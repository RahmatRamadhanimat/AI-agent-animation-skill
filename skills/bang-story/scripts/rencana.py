"""Validasi urutan shot, kemudian tulis CSV, SRT, dan waktu untuk pratinjau."""
import argparse
import csv
import json
from pathlib import Path

def cek(ok,msg):
    if not ok: raise ValueError(msg)

def waktu(frame,fps):
    ms=round(frame*1000/fps)
    menit,ms=divmod(ms,60000)
    return f'{menit//60:02}:{menit%60:02}:{ms//1000:02},{ms%1000:03}'

def susun(data,out):
    for k in ('fps','lebar','tinggi','frame'):
        cek(type(data[k]) is int and data[k]>0,'Angka tidak valid '+k)
    fps=data['fps']
    n=data['frame']
    row=[]
    subs=[]
    for group in ['shot','dialog']:
        prev=0
        for i,c in enumerate(data.get(group,[]),1):
            label=f'{group} {i}'
            a,b=c['awal'],c['akhir']
            cek(type(a) is int and type(b) is int and 0<=a<b<=n,label+' di luar rentang')
            cek(a==prev if group=='shot' else a>=prev,label+' memiliki celah atau tumpang tindih')
            prev=b
            if group=='shot':
                cek(c['kamera'].strip() and c['aksi'].strip() and c['fokus'],label+' belum memiliki arahan lengkap')
                row.append([i,a,b,c['kamera'],c['aksi'],', '.join(c['fokus'])])
            else:
                cek(c['tokoh'] in data['tokoh'] and c['teks'].strip(),label+' tidak punya tokoh atau teks yang sah')
                subs.append(f"{i}\n{waktu(a,fps)} --> {waktu(b,fps)}\n{c['teks']}\n")
        if group=='shot':cek(prev==n,'Shot terakhir tidak mencapai akhir video')
    out.mkdir(parents=True,exist_ok=True)
    with (out/'shot.csv').open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.writer(f)
        writer.writerow(['Nomor','Awal','Akhir eksklusif','Kamera','Aksi','Fokus'])
        writer.writerows(row)
    (out/'dialog.srt').write_text('\n'.join(subs),encoding='utf-8')
    frames=sorted({f for _,a,b,*_ in row for f in (a,(a+b)//2,b-1)})
    (out/'sampel.json').write_text(json.dumps(frames),encoding='utf-8')
    print(f'{len(row)} shot, {len(subs)} dialog, {n} frame, {n/fps:g} detik')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('proyek',type=Path)
    p.add_argument('--out',type=Path,required=True)
    a=p.parse_args()
    try: susun(json.loads(a.proyek.read_text(encoding='utf-8')),a.out)
    except (ValueError,KeyError,TypeError,OSError) as e:p.error(str(e))
