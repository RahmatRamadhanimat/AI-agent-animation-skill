"""Cache PNG berdasarkan isi proyek, lingkungan dan pengaturan shot."""
from hashlib import sha256
import json
from pathlib import Path
import os
import subprocess
import tempfile


def digest(data):
    return sha256(data).hexdigest()


def key(obj):
    return digest(json.dumps(obj,sort_keys=True,allow_nan=False,separators=(',',':')).encode())


def fingerprint(root):
    files=[]
    for path in sorted(root.rglob('*')):
        if path.is_symlink():
            raise ValueError('Gunakan aset lokal tanpa symlink')
        if path.is_file():
            with path.open('rb') as data:
                h=sha256()
                for chunk in iter(lambda:data.read(1024*1024),b''):
                    h.update(chunk)
            files.append((path.relative_to(root).as_posix(),h.hexdigest()))
    return key(files)


def slot(folder,scene,shot,frame):
    return folder/key([scene,shot])/f'{frame:08}.png'


def atomic(path,data):
    path.parent.mkdir(exist_ok=True,parents=True)
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as tmp:
        tmp.write(data)
    try:
        os.replace(tmp.name,path)
    finally:
        Path(tmp.name).unlink(missing_ok=True)


def save(path,data):
    atomic(path,data)
    atomic(path.with_suffix('.sha256'),digest(data).encode())


def valid(path):
    try:
        return digest(path.read_bytes())==path.with_suffix('.sha256').read_text(encoding='ascii')
    except (FileNotFoundError,UnicodeError):
        return False


def encode(paths,fps,audio,out):
    args=['ffmpeg','-nostdin','-v','error','-f','image2pipe','-framerate',str(fps),
          '-c:v','png','-i','pipe:0']
    if audio:
        args+=['-i',str(audio),'-map','0:v','-map','1:a','-c:a','aac','-b:a','160k']
    args+=['-t',str(len(paths)/fps),'-c:v','libx264','-crf','18','-pix_fmt','yuv420p',
           '-movflags','+faststart',str(out)]
    with subprocess.Popen(args,stdin=subprocess.PIPE) as proc:
        with proc.stdin:
            for path in paths:
                data=path.read_bytes()
                if digest(data)!=path.with_suffix('.sha256').read_text(encoding='ascii'):
                    raise ValueError('Cache berubah selama ekspor '+str(path))
                proc.stdin.write(data)
        if proc.wait():
            raise RuntimeError('FFmpeg gagal membuat MP4')
