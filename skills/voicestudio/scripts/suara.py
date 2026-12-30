"""Klien loopback VoiceStudio dan CLI OmniVoice lokal, tanpa kunci layanan publik."""
from pathlib import Path
from urllib import request
import argparse, contextlib, json, subprocess, tempfile, wave

class LocalOnly(request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        raise ValueError('Backend lokal mengalihkan permintaan. Periksa alamat.')

def call(port,path,data=None):
    url=f'http://127.0.0.1:{port}'+path
    body=json.dumps(data,ensure_ascii=False).encode() if data else None
    req=request.Request(url,body,{'Content-Type':'application/json'})
    with request.build_opener(request.ProxyHandler({}),LocalOnly).open(req,timeout=900) as r:
        return r.read()

def synth(a):
    if a.out.exists(): raise FileExistsError(f'{a.out} sudah ada. Pakai nama take lain.')
    if not a.teks.strip(): raise ValueError('Teks kosong')
    a.out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=a.out.parent) as d:
        tmp=Path(d)/'hasil.wav'
        if a.mode=='gguf':
            if not 8<=a.steps<=64:raise ValueError('Pilih 8 sampai 64 langkah')
            for f in (a.bin,a.model,a.codec,a.acuan,a.transkrip):
                if not f.is_file():raise FileNotFoundError(f)
            if not a.transkrip.read_text(encoding='utf-8').strip():raise ValueError('Transkrip acuan kosong')
            cmd=[str(a.bin.resolve()),'--model',str(a.model.resolve()),'--codec',str(a.codec.resolve()),
                 '--ref-wav',str(a.acuan.resolve()),'--ref-text',str(a.transkrip.resolve()),
                 '--lang',a.lang,'--steps',str(a.steps),'--seed',str(a.seed),'-o',str(tmp.resolve())]
            if a.duration is not None:
                if not 0<a.duration<3600:raise ValueError('Durasi tidak valid')
                cmd.extend(['--duration',str(a.duration)])
            subprocess.run(cmd,input=(a.teks+'\n').encode(),check=True,timeout=a.timeout,cwd=a.bin.resolve().parent)
        else:
            tmp.write_bytes(call(a.port,'/v1/audio/speech',dict(model=a.model,voice=a.voice,input=a.teks,response_format='wav')))
        with contextlib.closing(wave.open(str(tmp),'rb')) as w:
            frames=w.getnframes()
            data=w.readframes(frames)
            if not frames or len(data)!=frames*w.getsampwidth()*w.getnchannels() or not any(data):
                raise ValueError('Audio kosong atau terpotong')
            print(f'{a.out} · {frames/w.getframerate():.3f} s · {w.getframerate()} Hz')
        with a.out.open('xb') as file: file.write(tmp.read_bytes())

def main():
    p=argparse.ArgumentParser(description=__doc__)
    sub=p.add_subparsers(dest='mode',required=True)
    profil=sub.add_parser('profil')
    ucap=sub.add_parser('ucap')
    native=sub.add_parser('gguf')
    for mode in (profil,ucap):mode.add_argument('--port',type=int,default=3900)
    for mode in (native,ucap):
        mode.add_argument('--teks',required=True)
        mode.add_argument('--out',type=Path,required=True)
    ucap.add_argument('--model',default='tts-1')
    ucap.add_argument('--voice',required=True)
    for key in ('bin','model','codec','acuan','transkrip'):native.add_argument('--'+key,type=Path,required=True)
    native.add_argument('--lang',default='id')
    native.add_argument('--steps',type=int,default=10)
    native.add_argument('--duration',type=float)
    native.add_argument('--seed',type=int,default=422)
    native.add_argument('--timeout',type=int,default=900)
    a=p.parse_args()
    try:
        if a.mode=='profil':
            call(a.port,'/health')
            schema=json.loads(call(a.port,'/openapi.json'))
            if '/v1/audio/voices' not in schema.get('paths',{}):raise ValueError('Periksa kontrak versi server di /openapi.json')
            print(json.dumps(json.loads(call(a.port,'/v1/audio/voices')),ensure_ascii=False,indent=2))
        else:synth(a)
    except (ValueError,OSError,EOFError,wave.Error,subprocess.SubprocessError) as e:p.error(str(e))
if __name__=='__main__':main()
