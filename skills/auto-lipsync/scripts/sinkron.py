"""Analisis WAV dialog per tokoh menjadi master, SRT dan kurva bibir. Python 3.10+ dan NumPy."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys
import tempfile
import wave

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[2]/'indonesian-voice-director/scripts'))
from arahan import direct
from identitas import load, local_file, require

RATE = 24000
SHAPES = {'REST', 'MBP', 'FV', 'A', 'IE', 'OU', 'MID'}


def read_wav(data):
    import io
    with wave.open(io.BytesIO(data), 'rb') as stream:
        require((stream.getframerate(),stream.getsampwidth(),stream.getnchannels()) ==
                (RATE,2,1), 'WAV harus PCM16 mono 24000 Hz')
        x = np.frombuffer(stream.readframes(stream.getnframes()),dtype='<i2')
        require(len(x)==stream.getnframes() and len(x)>0,'WAV kosong atau terpotong')
    y=x.astype(np.float64)/32768
    require(np.max(abs(y))>=.003,'Klip hening atau terlalu pelan')
    return y


def shape_sequence(words):
    # Huruf ganda yang mewakili satu bunyi diberi satu bobot.
    units = re.findall(r'ng|ny|sy|kh|[a-z]',words.lower())
    table = {'a':('A',1.65),'i':('IE',1.45),'e':('IE',1.35),'u':('OU',1.55),'o':('OU',1.55),
             **dict.fromkeys('mbp',('MBP',.92)), **dict.fromkeys('fv',('FV',.95))}
    require(units,'Teks ucap tidak memuat huruf Latin')
    return [table.get(s,('MID',.68)) for s in units]


def lips(x, fps, offset, count, spoken, marks=None):
    # Periksa energi hingga setengah frame di sisi batas. Hilangkan DC.
    x=x-x.mean()
    rms=[]
    for i in range(count):
        a,b=round(i*RATE/fps-offset),round((i+1)*RATE/fps-offset)
        chunk=x[max(0,a):max(0,b)]
        rms.append(float(np.sqrt(np.mean(chunk**2))) if len(chunk) else 0)
    loud=np.array(rms)
    peak=float(np.max(loud))
    threshold=max(.0009,.049*peak)
    active=loud>threshold
    require(active.any(),'Tidak ada suara aktif')
    level=np.sqrt(np.clip((loud-threshold)/(max(.001,np.percentile(loud[active],90))),0,1))
    # Perkirakan posisi huruf hanya selama bagian bersuara. Marker opsional lebih diutamakan.
    weights=np.where(active,.60+.40*level,0.)
    time=(np.cumsum(weights)-.5*weights)/weights.sum()
    keys=shape_sequence(spoken)
    ends=np.cumsum([d for _,d in keys])
    indices=np.minimum(len(keys)-1,np.searchsorted(ends,time*ends[-1]))
    manual={}
    if marks is not None:
        require(isinstance(marks,list),'Marker harus berupa daftar')
        prev=0
        for m in marks:
            a,b,k=m['start'],m['end'],m['shape']
            require(type(a) is int and type(b) is int and prev<=a<b<=count and k in SHAPES,
                    'Marker bertabrakan atau tidak valid')
            prev=b
            for i in range(a,b):
                manual[i]=k
    result=[]
    for i in range(count):
        if not active[i]:
            result.append(['REST',0])
            continue
        k=manual.get(i,keys[indices[i]][0])
        amplitude=0 if k in ('MBP','REST') else round(.14+.86*float(level[i]),3)
        result.append([k,amplitude])
    return result


def stamp(f,fps):
    sec,ms=divmod(round(f*1000/fps),1000)
    return f'{sec//3600:02}:{sec//60%60:02}:{sec%60:02},{ms:03}'


def inputs(plan, clips, use_marks=True):
    # Validasi lintasan dan jeda lagi bila antrean hasil ekspor sudah diedit.
    roles={line['role']:{} for line in plan['lines']}
    direct(plan,{'profiles':roles})
    items=[]
    for line in plan['lines']:
        key=line['id']
        require(isinstance(line['cacheKey'],str) and re.fullmatch('[a-f0-9]{64}',line['cacheKey']),'Kunci take tidak sah')
        data=local_file(clips,key+'.wav').read_bytes()
        name=key+'.marks.json'
        marks=load(local_file(clips,name)) if use_marks and (clips/name).exists() else None
        items.append((line,data,marks))
    return items


def registry(items):
    return {c['id']:{'key':c['cacheKey'],'wav':hashlib.sha256(data).hexdigest(),
                     'spoken':c['spoken'],'role':c['role'],'emotion':c['emotion'],
                     'direction':c['direction']} for c,data,_ in items}


def assemble(plan,items,approved,out):
    current=registry(items)
    require(isinstance(approved,dict), "Daftar take tidak valid")
    delta=[key for key in current if current[key]!=approved.get(key)]
    require(not delta,'Take berubah atau belum dipilih '+', '.join(delta))
    frames,fps=plan['frames'],plan['fps']
    master=np.zeros(round(frames*RATE/fps),dtype=np.float64)
    cues,subtitles=[],[]
    for j,(c,data,marks) in enumerate(items,1):
        key=c['id']
        x=read_wav(data)
        a,b=c['start'],c['end']
        left,right=round(a*RATE/fps),round(b*RATE/fps)
        require(len(x)<=right-left,'Durasi melebihi slot '+key+'. Perbesar slot atau rekam ulang.')
        # Klip terpisah tanpa musik agar wajah pendengar tidak terpancing.
        fade=min(120,len(x)//3)
        if fade:
            ramp=np.linspace(0,1,fade)
            x[:fade]*=ramp
            x[-fade:]*=ramp[::-1]
        voiced=x[np.abs(x)>max(.001,np.max(abs(x))*.025)]
        require(len(voiced)>0,'Klip kosong '+key)
        gain=min(.92/np.max(abs(x)),.158/np.sqrt(np.mean(voiced**2)),8.)
        x*=gain
        master[left:left+len(x)]=x
        poses=lips(x,fps,left-a*RATE/fps,b-a,c['spoken'],marks)
        cues.append({**{k:c[k] for k in ['id','role','text','start','end','emotion']},'mouth':poses})
        subtitles.append(f"{j}\n{stamp(a,fps)} --> {stamp(b,fps)}\n{c['text']}\n")
    require(not out.exists(),'Folder tujuan sudah ada')
    out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as d:
        temp=Path(d)/'hasil'
        temp.mkdir()
        with wave.open(str(temp/'audio_master.wav'),'wb') as w:
            w.setparams((1,2,RATE,0,'NONE','not compressed'))
            w.writeframes(np.rint(master*32767).astype('<i2').tobytes())
        (temp/'dialog.srt').write_text('\n'.join(subtitles), encoding='utf-8')
        (temp/'lipsync.json').write_text(json.dumps(dict(fps=fps,frames=frames,lines=cues),
            ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
        temp.rename(out)
    return cues


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('mode',choices=['pilih','susun'])
    for name in ('plan','clips','manifest'):
        p.add_argument(name,type=Path)
    p.add_argument('--out',type=Path)
    args=p.parse_args()
    try:
        plan=load(args.plan)
        items=inputs(plan,args.clips)
        if args.mode=='pilih':
            for _,data,_ in items:
                read_wav(data)
            args.manifest.parent.mkdir(parents=True,exist_ok=True)
            with args.manifest.open('x',encoding='utf-8') as file:
                file.write(json.dumps(registry(items),ensure_ascii=False,indent=2)+'\n')
        else:
            require(args.out is not None,'Tentukan --out')
            assemble(plan,items,load(args.manifest),args.out)
        print(args.mode,'OK',len(items),'dialog',plan['frames'],'frame')
    except (OSError,EOFError,wave.Error,TypeError,ValueError,KeyError) as e:
        p.error(str(e))


if __name__=='__main__':
    main()
