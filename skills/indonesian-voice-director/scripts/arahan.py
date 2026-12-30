"""Siapkan teks ucap, tempo, dan daftar take per tokoh. Tidak memanggil layanan suara."""
import argparse
import json
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]/'voice-dna/scripts'))
from identitas import digest, fingerprint, load, require, verify

NUM = 'nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas'.split()
EMOTIONS = ('netral','ramah','penasaran','kaget','kesal','jahil','sedih')


def bilang(n):
    if not 0 <= n < 1_000_000_000:
        raise ValueError('Isi spoken untuk bilangan ini')
    if n < 12:
        return NUM[n]
    if n < 20:
        return NUM[n-10]+' belas'
    for k, label in [(1_000_000,'juta'), (1000,'ribu'), (100,'ratus'), (10,'puluh')]:
        if n >= k:
            q, r = divmod(n, k)
            head = 'se'+label if q == 1 and k in (100,1000) else bilang(q)+' '+label
            return head+(' '+bilang(r) if r else '')


def spoken(text, lexicon):
    require(isinstance(text,str) and text.strip(), 'Teks kosong')
    require(isinstance(lexicon, dict), 'Kamus harus berupa objek')
    for name, value in lexicon.items():
        require(name.strip() and isinstance(value,str) and value.strip(), 'Entri kamus kosong')
    if lexicon:
        words = sorted(lexicon, key=len, reverse=True)
        # Peka kapital agar singkatan seperti HP tidak mengubah bagian kata.
        pat = r'(?<!\w)(?:'+'|'.join(map(re.escape, words))+r')(?!\w)'
        text = re.sub(pat, lambda m: lexicon[m[0]], text)
    number = r'(?:[1-9]\d{0,2}(?:\.\d{3})+|[1-9]\d*|0)'
    def rupiah(m):
        return bilang(int(m[1].replace('.','')))+' rupiah'
    text = re.sub(r'(?i)(?<!\w)Rp\.?\s*('+number+r')(?!\w|[.,]\d)', rupiah, text)
    text = re.sub(r'(?<![\w.,])('+number+r')\s*%', lambda m: bilang(int(m[1].replace('.','')))+' persen', text)
    require(not re.search(r'\d',text), 'Tentukan spoken untuk angka, tanggal, nomor atau jam yang ambigu')
    return ' '.join(text.split())


def direct(plan, snapshot):
    require(isinstance(plan,dict), 'Format dialog tidak valid')
    fps, frames, lines = plan['fps'], plan['frames'], plan['lines']
    require(type(fps) is int and 1<=fps<=120 and type(frames) is int and frames>0, 'Durasi tidak valid')
    require(isinstance(lines,list) and lines, 'Daftar dialog kosong')
    cues, seen, prev = [], set(), 0
    for row in lines:
        require(isinstance(row,dict), 'Baris harus berupa objek')
        key, role, a, b = (row[k] for k in ('id','role','start','end'))
        require(isinstance(key,str) and re.fullmatch('[a-z0-9][a-z0-9_-]*',key) and key not in seen, 'ID dialog tidak valid atau ganda')
        seen.add(key)
        require(role in snapshot['profiles'], 'Pemeran tidak terdaftar '+key)
        require(type(a) is int and type(b) is int and prev<=a<b<=frames, 'Dialog bertabrakan atau di luar durasi '+key)
        prev=b
        emotion=row['emotion']
        require(emotion in EMOTIONS, 'Ekspresi tidak dikenal '+key)
        require(isinstance(row['text'], str) and row['text'].strip() and '\n' not in row['text'], 'Subtitle tidak valid '+key)
        words=spoken(row['spoken'],{}) if 'spoken' in row else spoken(row['text'],plan.get('lexicon',{}))
        direction=row['direction']
        require(isinstance(direction,str) and direction.strip(), 'Beri arahan akting '+key)
        seconds=(b-a)/fps
        pace=len(words.split())/seconds
        # Pindah posisi pada timeline tidak mengubah rekaman yang dipilih.
        take=digest([role,snapshot['profiles'][role],words,emotion,direction])
        cues.append(dict(id=key,role=role,start=a,end=b,text=row['text'],spoken=words,
                         emotion=emotion,direction=direction,cacheKey=take,
                         wordsPerSecond=round(pace,2),reviewPace=pace>3.8))
    return dict(fps=fps,frames=frames,lines=cues)


def prepare(script, voices, lock):
    snap=fingerprint(voices)
    verify(snap,load(lock))
    return direct(load(script),snap)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('script','voices','lock','out'):
        p.add_argument(arg,type=Path)
    a=p.parse_args()
    try:
        result=prepare(a.script,a.voices,a.lock)
        a.out.parent.mkdir(parents=True,exist_ok=True)
        with a.out.open('x',encoding='utf-8') as f:
            f.write(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
        for row in result['lines']:
            print(row['id'],row['role'],row['spoken'],'[tinjau tempo]' if row['reviewPace'] else '')
    except (ValueError,KeyError,TypeError,OSError) as ex:
        p.error(str(ex))
