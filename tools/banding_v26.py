"""Susun dua versi adegan dalam satu video 4∶5 dengan audio dari versi baru."""
import argparse
from fractions import Fraction
import json
from pathlib import Path
import subprocess
import tempfile


def info(src):
    data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(src)]))
    stream=next((s for s in data['streams'] if s['codec_type']=='video'),None)
    if not stream or stream['width']*9!=stream['height']*16:
        raise ValueError('Perlu video 16∶9')
    return Fraction(stream['avg_frame_rate']),int(stream['nb_frames'])


def compare(old,new,out):
    if out.exists() or out.is_symlink() or out.suffix.lower()!='.mp4':
        raise ValueError('Gunakan jalur MP4 baru')
    fps,frames=info(old)
    if (fps,frames)!=info(new):
        raise ValueError('FPS atau jumlah frame berbeda')
    out.parent.mkdir(parents=True,exist_ok=True)
    layers=[]
    for i,title,color in [(0,'V2.2    /    Kopi Bikin Melek','0xe2e8ea'),(1,'V2.6    /    Kopi Bikin Melek','0xffcd71')]:
        layers.append(f'[{i}:v]setpts=PTS-STARTPTS,scale=768:432:flags=lanczos,setsar=1,'
                      f'pad=768:480:0:48:0x10232f,drawtext=font=DejaVu Sans Bold:'
                      f"text='{title}':fontsize=21:fontcolor={color}:x=24:y=14[p{i}]")
    layers.append('[p0][p1]vstack=inputs=2[out]')
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        path=Path(tmp)/'film.mp4'
        subprocess.run(['ffmpeg','-v','error','-nostdin','-i',str(old),'-i',str(new),
                        '-filter_complex',';'.join(layers),'-map','[out]','-map','1:a:0',
                        '-r',str(fps),'-fps_mode','cfr','-c:a','copy','-c:v','libx264','-crf','18','-pix_fmt','yuv420p',
                        '-movflags','+faststart',str(path)],check=True)
        encoded=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0',
                           '-show_streams','-of','json',str(path)]))['streams'][0]
        if Fraction(encoded['avg_frame_rate'])!=fps or int(encoded['nb_frames'])!=frames:
            raise ValueError('Jumlah frame atau FPS berubah saat penggabungan')
        path.rename(out)


if __name__=='__main__':
    root=Path(__file__).resolve().parents[1]
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--lama',type=Path,default=root/'docs/kopi-v22.mp4')
    cli.add_argument('--baru',type=Path,default=root/'docs/kopi-v26.mp4')
    cli.add_argument('--out',type=Path,required=True)
    args=cli.parse_args()
    compare(args.lama,args.baru,args.out)
    print('Siap',args.out)
