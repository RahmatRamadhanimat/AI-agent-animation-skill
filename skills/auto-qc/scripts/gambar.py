"""Tandai rentang hitam atau hampir diam untuk ditinjau setelah enkode."""
from pathlib import Path
import argparse
import json
import subprocess


def spans(images,hold,black=10,threshold=.15):
    if hold<2:
        raise ValueError('Rentang diam minimal dua frame')
    dark=still=None
    last=None
    count=0
    alerts=[]
    for i,pixels in enumerate(images):
        if not pixels or last is not None and len(last)!=len(pixels):
            raise ValueError('Ukuran sampel gambar tidak konsisten')
        is_dark=max(pixels)<=black
        if is_dark and dark is None:
            dark=i
        if not is_dark and dark is not None:
            alerts.append(dict(kind='hitam',start=dark,end=i))
            dark=None
        steady=last is not None and not is_dark and max(last)>black and (
            sum(abs(x-y) for x,y in zip(last,pixels))/len(pixels)<=threshold)
        if steady and still is None:
            still=i-1
        if not steady and still is not None:
            if i-still>=hold:
                alerts.append(dict(kind='diam',start=still,end=i))
            still=None
        last=pixels
        count+=1
    if dark is not None:
        alerts.append(dict(kind='hitam',start=dark,end=count))
    if still is not None and count-still>=hold:
        alerts.append(dict(kind='diam',start=still,end=count))
    if not count:
        raise ValueError('Video kosong')
    return dict(frames=count,review=alerts)


def scan_video(path,hold):
    cmd=['ffmpeg','-v','error','-nostdin','-xerror','-i',str(path),'-map','0:v:0',
         '-vf','scale=96:54:flags=area,format=gray','-vsync','0','-f','rawvideo','-']
    with subprocess.Popen(cmd,stdout=subprocess.PIPE) as proc:
        def images():
            while chunk:=proc.stdout.read(96*54):
                if len(chunk)!=96*54:
                    raise ValueError('Frame tidak lengkap')
                yield chunk
        with proc.stdout:
            report=spans(images(),hold)
        if proc.wait():
            raise RuntimeError('Dekode gagal')
    return report


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('file',type=Path)
    cli.add_argument('--hold',type=int,default=24)
    args=cli.parse_args()
    print(json.dumps(scan_video(args.file,args.hold),indent=2))
