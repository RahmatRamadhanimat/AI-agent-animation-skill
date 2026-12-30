"""Periksa stream dan metadata frame. Dependensi eksternal hanya FFmpeg dan FFprobe."""
import argparse, json, math, subprocess
from fractions import Fraction
from pathlib import Path

def audit(path,n,margin):
    l,t,r,b=margin
    count=0
    with path.open(encoding='utf-8') as f:
        for i,line in enumerate(f):
            row=json.loads(line)
            if row['frame']!=i or i>=n:raise ValueError(f'Indeks frame tidak sesuai di baris {i+1}')
            if row['tembus']:raise ValueError(f"Penetrasi pada frame {i} {row['tembus']}")
            for name in row['fokus']:
                if name not in row['kotak']:raise ValueError(f'{name} hilang pada frame {i}')
                x1,y1,x2,y2=row['kotak'][name]
                if not (l<x1<x2<1-r and t<y1<y2<1-b):raise ValueError(f'Batas tidak aman pada frame {i} untuk {name}')
            count+=1
    if count!=n:raise ValueError(f'{count} dari {n} frame tercatat')

def check(a):
    margin=tuple(map(float,a.margin.split(',')))
    l,t,r,b=margin
    if not all(0<=v<1 for v in margin) or l+r>=1 or t+b>=1:raise ValueError('Margin tidak valid')
    if a.frames<1 or a.fps<=0:raise ValueError('Durasi tidak valid')
    cmd=['ffprobe','-v','error','-count_frames','-show_streams','-of','json',str(a.file)]
    streams=json.loads(subprocess.check_output(cmd))['streams']
    v=next((x for x in streams if x['codec_type']=='video'),None)
    au=next((x for x in streams if x['codec_type']=='audio'),None)
    if not v:raise ValueError('Stream video tidak ditemukan')
    size=f"{v['width']}x{v['height']}"
    if size!=a.size or Fraction(v['avg_frame_rate'])!=a.fps or int(v['nb_read_frames'])!=a.frames:
        raise ValueError(f"Video terukur {size} {v['avg_frame_rate']} fps {v['nb_read_frames']} frame")
    duration=a.frames/a.fps
    if not au and not a.silent:raise ValueError('Stream audio tidak ditemukan')
    for s in [v]+([au] if au else []):
        delay=float(s.get('start_time',0))-float(v.get('start_time',0))
        if abs(float(s['duration'])-duration)>1/a.fps+.001 or abs(delay)>1/a.fps+.001:
            raise ValueError('Periksa durasi dan sinkron awal '+s['codec_type'])
    subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(a.file),'-f','null','-'],check=True)
    if a.bounds:audit(a.bounds,a.frames,margin)
    if a.sheet:
        a.sheet.parent.mkdir(parents=True,exist_ok=True)
        n=min(a.frames,12)
        vf=(f'fps={n}/{duration},scale=320:-2,drawbox=x=iw*{l}:y=ih*{t}:w=iw*{1-l-r}:h=ih*{1-t-b}:color=red@0.8:t=2,'
            f'tile={min(4,n)}x{math.ceil(n/4)}')
        subprocess.run(['ffmpeg','-v','error','-y','-i',str(a.file),'-vf',vf,'-frames:v','1',str(a.sheet)],check=True)
        if not a.sheet.is_file():raise ValueError('Lembar kontak tidak terbentuk')
    print(json.dumps(dict(ukuran=size,frame=a.frames,fps=a.fps,detik=duration,audio=bool(au),audit_batas=bool(a.bounds))))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('file',type=Path)
    p.add_argument('--size',required=True)
    p.add_argument('--frames',type=int,required=True)
    p.add_argument('--fps',type=int,required=True)
    p.add_argument('--silent',action='store_true')
    p.add_argument('--sheet',type=Path)
    p.add_argument('--margin',default='0.07,0.1,0.15,0.2')
    p.add_argument('--bounds',type=Path)
    try:check(p.parse_args())
    except (ValueError,KeyError,OSError,subprocess.SubprocessError) as e:p.error(str(e))
