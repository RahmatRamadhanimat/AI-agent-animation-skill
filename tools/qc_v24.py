"""Periksa adegan lokal, usulkan perbaikan dan gunakan ulang frame tepercaya."""
import argparse
import json
from pathlib import Path
import runpy
import sys
import tempfile
import time
import wave

ROOT=Path(__file__).resolve().parents[1]
SKILLS=ROOT/'skills'
for folder in ('auto-qc','auto-fix','render-optimizer'):
    sys.path.insert(0,str(SKILLS/folder/'scripts'))
from audit24 import inspect,validate
from gambar import scan_video
from koreksi import repair
from cache24 import atomic,encode,fingerprint,key,save,slot,valid

serve=runpy.run_path(str(SKILLS/'produksi-animasi/scripts/render.py'))['serve']
check=runpy.run_path(str(SKILLS/'periksa-animasi/scripts/cek.py'))['check']


def write(path,obj):
    atomic(path,(json.dumps(obj,indent=2,ensure_ascii=False,allow_nan=False)+'\n').encode())


def scan(page,plan):
    rows=[]
    for shot in plan['shots']:
        for start in range(shot['start'],shot['end'],120):
            rows.extend(page.evaluate("""async ([shot,start,end])=>{
              const rows=[];
              for(let f=start;f<end;f++) rows.push(await window.qcFrame(f,shot,false));
              return rows;
            }""",[shot,start,min(start+120,shot['end'])]))
    return rows,inspect(plan,rows)


def run(a):
    from playwright.sync_api import sync_playwright
    t0=time.perf_counter()
    root,out,cache=[p.resolve() for p in (a.root,a.out,a.cache)]
    if (root==out or root in out.parents or root==cache or root in cache.parents
            or cache==out or out in cache.parents or cache in out.parents):
        raise ValueError('Pisahkan direktori sumber, hasil dan cache')
    if out.exists() or a.out.is_symlink():
        raise FileExistsError('Pilih folder keluaran baru')
    if not (root/'index.html').is_file():
        raise ValueError('Tidak ada index.html')
    w,h=map(int,a.size.split('x'))
    if min(w,h)<=0 or w%2 or h%2:
        raise ValueError('Pilih ukuran positif dan genap')
    plan=json.loads(a.plan.read_text(encoding='utf8'))
    validate(plan)
    n,fps=plan['frames'],plan['fps']
    audio=None if a.silent else root/'audio_master.wav'
    if audio:
        with wave.open(str(audio)) as stream:
            if abs(stream.getnframes()-n*stream.getframerate()/fps)>1:
                raise ValueError('Durasi WAV tidak sama dengan adegan')
    basehash=fingerprint(root)
    out.mkdir(parents=True)
    errors=[]
    def ensure():
        if errors:
            raise RuntimeError(errors[:4])
    with serve(root) as base,sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,executable_path=a.browser,
                                   args=['--enable-webgl','--enable-unsafe-swiftshader'])
        try:
            page=browser.new_page(viewport={'width':w,'height':h},service_workers='block')
            page.on('pageerror',lambda err:errors.append(str(err)))
            page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
            page.on('response',lambda res:errors.append(res.url) if res.status>=400 else None)
            def local(route):
                if route.request.url.startswith(base+'/'):
                    route.continue_()
                else:
                    errors.append(route.request.url)
                    route.abort()
            page.route('**/*',local)
            page.goto(base+'/index.html?clean=1')
            page.wait_for_function('window.isReady===true',timeout=60000)
            page.evaluate('async()=>{await document.fonts.ready}')
            ensure()
            info=page.evaluate('window.qcFrame && window.animationInfo')
            if not info or (info['fps'],info['frames'])!=(fps,n) or info['width']*h!=info['height']*w:
                raise ValueError('Periksa qcFrame, rasio, FPS dan panjang adegan')
            rows,report=scan(page,plan)
            write(out/'sebelum.json',report)
            edits=[]
            original=plan
            if a.fix and report['failed']:
                plan,edits=repair(plan,report)
                if edits:
                    validate(plan)
                    rows,report=scan(page,plan)
            ensure()
            write(out/'shot.json',plan)
            write(out/'perubahan.json',edits)
            write(out/'sesudah.json',report)
            bounds=out/'batas.jsonl'
            atomic(bounds,b''.join((json.dumps(r,allow_nan=False)+'\n').encode() for r in rows))
            print(len(edits),'shot diubah.',report['failed'],'frame perlu diperiksa.',flush=True)
            def paint(f,shot):
                actual=page.evaluate('([f,s])=>window.qcFrame(f,s,true)',[f,shot])
                if actual!=f:
                    raise ValueError('Waktu render berbeda')
                data=page.screenshot(type='png',timeout=90000)
                ensure()
                return data
            for f in sorted(set(a.preview)):
                if not 0<=f<n:
                    raise ValueError('Nomor pratinjau tidak valid')
                for label,p in [('awal',original),('akhir',plan)]:
                    s=next(s for s in p['shots'] if s['start']<=f<s['end'])
                    atomic(out/f'{label}-{f:04}.png',paint(f,s))
            if report['failed']:
                return 2
            if not a.render:
                return 0
            scene=key(['png-v1',basehash,w,h,browser.version,a.epoch,
                       page.evaluate('[navigator.platform,navigator.language,devicePixelRatio]')])
            paths=[]
            fresh=0
            for shot in plan['shots']:
                for f in range(shot['start'],shot['end']):
                    path=slot(cache,scene,shot,f)
                    if not valid(path):
                        save(path,paint(f,shot))
                        fresh+=1
                    paths.append(path)
                print(shot['id'],len(paths),'/',n,flush=True)
            ensure()
        finally:
            browser.close()
    if fingerprint(root)!=basehash:
        raise ValueError('Sumber berubah saat proses. Ulangi dengan cache baru.')
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        video=Path(tmp)/'film.mp4'
        encode(paths,fps,audio,video)
        check(argparse.Namespace(file=video,fps=fps,size=a.size,frames=n,bounds=bounds,
              margin=','.join(map(str,plan['margin'])),silent=a.silent,sheet=out/'kontak.jpg'))
        review=scan_video(video,max(fps,2))
        if review['frames']!=n:
            raise ValueError('Jumlah gambar terdekode berbeda')
        write(out/'gambar.json',review)
        if review['review']:
            print('Tinjau rentang hitam atau diam dalam gambar.json')
        video.rename(out/'film.mp4')
    stats=dict(frames=n,rendered=fresh,reused=n-fresh,seconds=round(time.perf_counter()-t0,2),
               bytes=sum(p.stat().st_size for p in paths),scene=scene)
    write(out/'render.json',stats)
    print(stats)
    return 0


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('root',type=Path)
    p.add_argument('--plan',type=Path,default=ROOT/'examples/v24/shot.json')
    p.add_argument('--out',required=True,type=Path)
    p.add_argument('--cache',type=Path,default=ROOT/'output/cache-v24')
    p.add_argument('--epoch',default='1',help='Ganti setelah mengubah font, sistem atau GPU')
    p.add_argument('--size',default='640x360')
    p.add_argument('--browser')
    p.add_argument('--silent',action='store_true')
    p.add_argument('--fix',action='store_true')
    p.add_argument('--render',action='store_true')
    p.add_argument('--preview',nargs='+',type=int,default=[])
    try:
        sys.exit(run(p.parse_args()))
    except (OSError,ValueError,RuntimeError,KeyError,wave.Error) as error:
        p.error(str(error))
