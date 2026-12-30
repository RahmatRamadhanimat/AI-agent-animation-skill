"""Periksa rantai sebab-akibat dan turunkan satu timeline menjadi rencana produksi."""
import re


def check(ok,message):
    if not ok:
        raise ValueError(message)


def text(value):
    return isinstance(value,str) and bool(value.strip()) and '\n' not in value


def ident(s):
    return isinstance(s,str) and re.fullmatch('[a-z0-9][a-z0-9_-]*',s)


def fields(data,required,optional=''):
    check(isinstance(data,dict),'Entri harus berupa objek')
    missing=set(required.split())-data.keys()
    extra=data.keys()-set((required+' '+optional).split())
    check(not missing,'Kolom belum diisi '+', '.join(sorted(missing)))
    check(not extra,'Kolom tidak dikenal '+', '.join(sorted(extra)))


def names(items):
    return isinstance(items,list) and all(text(x) for x in items) and len(set(items))==len(items)


def validate(ep,cast):
    fields(ep,'series number title goal obstacle fps frames width height shots lines')
    for k in ('title','goal','obstacle'):
        check(text(ep[k]),'Isi '+k)
    for k in ('number','fps','frames','width','height'):
        check(type(ep[k]) is int and ep[k]>0,'Periksa '+k)
    check(ep['fps']<=120,'FPS melebihi 120')
    check(isinstance(ep['shots'],list) and ep['shots'],'Shot kosong')
    cursor=0
    graph={}
    for s in ep['shots']:
        fields(s,'id start end cast camera action focus cause result','events')
        tag=s['id']
        check(ident(tag) and tag not in graph,'ID shot tidak sah atau ganda')
        check(type(s['start']) is int and s['start']==cursor and type(s['end']) is int
              and s['end']>cursor,'Celah atau tumpang tindih di '+tag)
        check(names(s['cast']) and set(s['cast'])<=cast.keys(),'Pemeran tidak sah di '+tag)
        check(names(s['focus']) and s['focus'],'Fokus kosong di '+tag)
        check(all(text(s[k]) for k in ('camera','action','result')),'Lengkapi aksi, hasil dan kamera di '+tag)
        causes=s['cause']
        check(names(causes) and set(causes)<=graph.keys() and bool(causes)==bool(graph),
              'Sebab hilang atau mengacu ke masa depan di '+tag)
        graph[tag]=causes
        check(isinstance(s.get('events',[]),list),'events harus berupa daftar di '+tag)
        cursor=s['end']
    check(cursor==ep['frames'],'Shot terakhir tidak menutup timeline')
    # Telusuri dari penutup agar cabang paralel juga boleh berkontribusi.
    needed={tag}
    for node in reversed(graph):
        if node in needed:
            needed.update(graph[node])
    check(len(needed)==len(graph),'Shot terputus dari akhir '+', '.join(sorted(graph.keys()-needed)))
    cursor=0
    seen=set()
    check(isinstance(ep['lines'],list),'lines harus berupa daftar')
    for line in ep['lines']:
        fields(line,'id role start end text emotion direction','needs spoken')
        key=line['id']
        check(ident(key) and key not in seen,'ID dialog tidak sah atau ganda')
        seen.add(key)
        a,b=line['start'],line['end']
        check(type(a) is int and type(b) is int and cursor<=a<b<=ep['frames'],'Waktu dialog salah '+key)
        check(line['role'] in cast and text(line['text']) and text(line['direction']),'Dialog tidak lengkap '+key)
        check(line['emotion'] in ('netral','ramah','penasaran','kaget','kesal','jahil','sedih'),'Emosi tidak dikenal '+key)
        if 'spoken' in line:
            check(text(line['spoken']),'Teks ucap kosong '+key)
        check(names(line.get('needs',[])),'Periksa syarat dialog '+key)
        cursor=b


def plan(ep,cast):
    return dict(judul=ep['title'],fps=ep['fps'],frame=ep['frames'],lebar=ep['width'],tinggi=ep['height'],
                tokoh=[p['name'] for p in cast.values()],
                shot=[dict(awal=s['start'],akhir=s['end'],kamera=s['camera'],aksi=s['action'],fokus=s['focus'])
                      for s in ep['shots']],
                dialog=[dict(awal=d['start'],akhir=d['end'],tokoh=cast[d['role']]['name'],teks=d['text'])
                        for d in ep['lines']])


def dialogue(ep):
    return dict(fps=ep['fps'],frames=ep['frames'],
                lines=[{k:v for k,v in d.items() if k!='needs'} for d in ep['lines']])


def script(ep,cast):
    parts=[f"# E{ep['number']:02} · {ep['title']}",'**Tujuan** — '+ep['goal'],'**Hambatan** — '+ep['obstacle']]
    lookup={s['id']:s['result'] for s in ep['shots']}
    for s in ep['shots']:
        parts.append(f"## {s['id']} · {s['start']/ep['fps']:.2f}–{s['end']/ep['fps']:.2f} detik")
        for c in s['cause']:
            parts.append(f"*Dari {c}* — {lookup[c]}")
        parts.extend(['*'+s['camera']+'*',s['action']])
        for d in ep['lines']:
            if s['start']<=d['start']<s['end']:
                parts.append(f"**{cast[d['role']]['name']}** ({d['emotion']}) — “{d['text']}”")
        parts.append('**Akibat** — '+s['result'])
    return '\n\n'.join(parts)+'\n'
