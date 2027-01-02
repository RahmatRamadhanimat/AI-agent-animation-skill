"""Render halaman lokal deterministik dengan Chromium dan FFmpeg, tanpa folder frame."""
import argparse, asyncio, contextlib, functools, http.server
import subprocess, threading, tempfile
from pathlib import Path

class Local(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()

@contextlib.contextmanager
def serve(root):
    handler=functools.partial(Local,directory=str(root))
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
        thread=threading.Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try: yield f'http://127.0.0.1:{server.server_port}'
        finally: server.shutdown(); thread.join()

def video_cmd(a,part):
    cmd=['ffmpeg','-nostdin','-v','error','-f','image2pipe','-framerate',str(a.fps),'-c:v','png','-i','pipe:0']
    if a.audio:
        cmd+=['-ss',str(a.start/a.fps),'-i',str(a.audio),'-map','0:v','-map','1:a:0','-af','apad','-c:a','aac','-b:a','192k']
    return cmd+['-t',str(a.frames/a.fps),'-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(part)]

async def run(a):
    from playwright.async_api import async_playwright
    errors=[]
    w,h=map(int,a.size.lower().split('x'))
    if min(w,h,a.fps)<=0 or w%2 or h%2 or a.start<0:raise ValueError('Ukuran genap dan FPS positif diperlukan')
    if a.frames is not None and (a.frames<1 or a.out.suffix.lower()!='.mp4'):raise ValueError('Gunakan --frames positif dan --out nama.mp4')
    if a.audio and not a.audio.is_file():raise FileNotFoundError(a.audio)
    if not (a.root/'index.html').is_file():raise FileNotFoundError(a.root/'index.html')
    if a.frames and a.out.exists():raise FileExistsError(a.out)
    a.out.parent.mkdir(parents=True,exist_ok=True)
    with serve(a.root.resolve()) as base, tempfile.TemporaryDirectory(dir=a.out.parent) as temp:
        async with async_playwright() as pw:
            browser=await pw.chromium.launch(headless=True,executable_path=a.browser,args=['--enable-webgl','--enable-unsafe-swiftshader'])
            page=await browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.on('response',lambda r:errors.append(f'{r.status} {r.url}') if r.status>=400 else None)
            await page.goto(base+'/index.html?clean=1&t=0'+('&draft=1' if a.preview else ''),wait_until='load')
            if errors:raise RuntimeError(errors)
            await page.wait_for_function('window.isReady === true && typeof window.setAnimationTime === "function"',timeout=90000)
            if a.gaya:
                supported=await page.evaluate('''id => typeof window.setVisualStyle==="function" &&
                    Object.hasOwn(window.visualStyles??{},id)''',a.gaya)
                if not supported:raise ValueError('Gaya visual tidak didukung oleh adegan ini: '+a.gaya)
                await page.evaluate('id => window.setVisualStyle(id)',a.gaya)
            if a.rig:
                supported=await page.evaluate('''id => typeof window.setRigProfile==="function" &&
                    Object.hasOwn(window.rigLabels??{},id)''',a.rig)
                if not supported:raise ValueError('Profil rig tidak didukung oleh adegan ini: '+a.rig)
                await page.evaluate('id => window.setRigProfile(id)',a.rig)
            info=await page.evaluate('window.animationInfo || null')
            if info and (info['fps']!=a.fps or info['width']*h!=info['height']*w):
                raise ValueError(f'FPS atau rasio tidak sesuai dengan adegan {info}')
            ids=range(a.start,a.start+a.frames) if a.frames else sorted(set(a.preview))
            if min(ids)<0 or (info and max(ids)>=info['frames']):raise ValueError('Frame di luar adegan')
            print('Render',len(ids),'frame',w,h,'FPS',a.fps,flush=True)
            part=Path(temp)/'film.mp4'
            proc=None
            if a.frames: proc=subprocess.Popen(video_cmd(a,part),stdin=subprocess.PIPE)
            else: a.out.mkdir(exist_ok=True,parents=True)
            try:
                for i in ids:
                    await page.evaluate('async t => {await window.setAnimationTime(t); await document.fonts.ready}',i/a.fps)
                    data=await page.screenshot(type='png',timeout=90000)
                    if errors:raise RuntimeError(errors)
                    if proc:proc.stdin.write(data)
                    else:(a.out/f'frame-{i:06d}.png').write_bytes(data)
            finally:
                if proc:
                    try:proc.stdin.close()
                    finally:proc.wait()
                await browser.close()
            if proc:
                if proc.returncode:raise RuntimeError('FFmpeg gagal')
                count=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-count_frames','-show_entries','stream=nb_read_frames','-of','csv=p=0',str(part)])
                if int(count)!=a.frames:raise RuntimeError('Jumlah frame hasil berbeda')
                part.replace(a.out)
            print(a.out)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('root',type=Path,help='Folder index.html')
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--browser',help='Path Chromium jika tidak memakai bawaan Playwright')
    p.add_argument('--rig',help='Profil dalam window.rigLabels, misalnya otomatis')
    p.add_argument('--gaya',help='ID dalam window.visualStyles, jika didukung adegan')
    p.add_argument('--size',default='1080x1920')
    p.add_argument('--fps',type=int,default=30)
    p.add_argument('--start',type=int,default=0)
    p.add_argument('--audio',type=Path,help='Master lengkap dari detik nol')
    mode=p.add_mutually_exclusive_group(required=True)
    mode.add_argument('--preview',type=int,nargs='+',help='Indeks frame, mulai dari 0')
    mode.add_argument('--frames',type=int,help='Jumlah frame mulai dari --start')
    asyncio.run(run(p.parse_args()))
