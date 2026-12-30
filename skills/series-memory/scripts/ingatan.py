"""Bangun ulang ingatan seri dari sumber berurutan. Tak ada basis data global."""
from copy import deepcopy
import json
import re
from alur import check,fields,ident,names,text
from kontinuitas import apply


def read(path):
    def unique(items):
        result={}
        for k,v in items:
            check(k not in result,'Kunci JSON ganda '+k)
            result[k]=v
        return result
    try:
        return json.loads(path.read_text(encoding='utf-8'),object_pairs_hook=unique)
    except ValueError as e:
        raise ValueError(f'{path.name} · {e}') from e


def initial(data):
    fields(data,'id title cast facts state')
    check(ident(data['id']) and text(data['title']),'Periksa ID dan judul seri')
    cast,facts,states=data['cast'],data['facts'],data['state']
    for table in (cast,facts,states):
        check(isinstance(table,dict) and all(ident(k) for k in table),'Periksa ID kamus seri')
    check(cast and all(text(x) for x in [*facts.values(),*states.values()]),'Periksa tokoh, fakta dan keadaan')
    known={}
    for actor,p in cast.items():
        fields(p,'name traits goal speech knows')
        check(text(p['name']) and text(p['goal']) and text(p['speech']) and names(p['traits']) and p['traits'],
              'Profil tidak lengkap '+actor)
        check(names(p['knows']) and set(p['knows'])<=facts.keys(),'Pengetahuan awal tidak sah '+actor)
        known[actor]={k:dict(origin='awal',evidence='Profil awal') for k in p['knows']}
    check(names([p['name'] for p in cast.values()]),'Nama pemeran ganda')
    return dict(id=data['id'],title=data['title'],cast=deepcopy(cast),facts=dict(facts),
                state={k:dict(value=v,origin='awal') for k,v in states.items()},last=0,known=known,
                decisions={k:[] for k in cast},threads={},history=[])


def replay(root,until=None):
    state=initial(read(root/'seri.json'))
    folder=root/'episode'
    check(folder.is_dir(),'Direktori episode tidak ditemukan')
    if until is None:
        files=sorted(folder.glob('*.json'))
        check(all(re.fullmatch(r'[0-9]{3}\.json',p.name) for p in files),'Gunakan nama 001.json dan seterusnya')
        until=len(files)
    check(type(until) is int and 0<=until<=999,'Batas episode tidak valid')
    episodes=[]
    for n in range(1,until+1):
        path=folder/f'{n:03}.json'
        check(path.is_file(),'Episode hilang '+path.name)
        ep=read(path)
        try:
            state=apply(state,ep)
        except (ValueError,KeyError,TypeError) as e:
            raise ValueError(f'{path.name} · {e}') from e
        episodes.append(ep)
    return state,episodes


def actor_brief(state,actor):
    check(actor in state['cast'],'Tokoh tidak ditemukan '+actor)
    person=state['cast'][actor]
    lines=[f"# {person['name']} · setelah E{state['last']:02}",'',
           '**Tujuan** — '+person['goal'],'','**Cara bicara** — '+person['speech'],'',
           '**Sifat** — '+', '.join(person['traits']),'','## Yang sudah diketahui','']
    for key,event in state['known'][actor].items():
        lines.append(f"- {state['facts'][key]} ({event['origin']})")
    if not state['known'][actor]:
        lines.append('Belum ada fakta khusus.')
    lines+=['','## Keputusan terdahulu','']
    for d in state['decisions'][actor]:
        reason=' '+d['why'] if d['why'] else ''
        lines.append(f"- {d['origin']} · {d['decision']}{reason}")
    if not state['decisions'][actor]:
        lines.append('Belum ada keputusan.')
    return '\n'.join(lines)+'\n'


def brief(state):
    last=state['last']
    lines=[f"# {state['title']} · bekal menulis E{last+1:02}",'','## Akibat yang perlu diteruskan','']
    for item in state['history'][-3:]:
        lines.append(f"- E{item['number']:02} · **{item['title']}** — {item['ending']}")
    if not last:
        lines.append('Mulai dari tujuan tokoh.')
    lines+=['','## Keadaan terakhir','']
    for k,v in state['state'].items():
        lines.append(f"- **{k}** — {v['value']} ({v['origin']})")
    lines+=['','## Persoalan terbuka','']
    pending=sorted((v for v in state['threads'].values() if 'closed' not in v),key=lambda x:x['due'])
    for v in pending:
        label='lewat tenggat' if v['due']<=last else 'ditargetkan'
        lines.append(f"- {v['question']} ({v['origin']}, {label} E{v['due']:02})")
    if not pending:
        lines.append('Semua persoalan tercatat sudah selesai.')
    lines+=['','## Batas pengetahuan tokoh','']
    for key,p in state['cast'].items():
        lines.append('### '+p['name'])
        lines+=['',p['goal']+' '+p['speech'],'','Sifat yang dicatat — '+', '.join(p['traits']),'']
        for fact,info in state['known'][key].items():
            lines.append(f"- {state['facts'][fact]} ({info['origin']})")
        for fact in state['facts'].keys():
            if fact not in state['known'][key] and any(fact in mem for mem in state['known'].values()):
                lines.append('- Belum tahu — '+state['facts'][fact])
        for d in state['decisions'][key][-2:]:
            lines.append(f"- {d['origin']} · {d['decision']}"+(' '+d['why'] if d['why'] else ''))
        lines.append('')
    return '\n'.join(lines)


def board(data,episodes,draft=None):
    from pathlib import Path
    state=initial(data)
    pages=[]
    for ep in episodes+([draft] if draft else []):
        state=apply(state,ep)
        pages.append(dict(ep=ep,draft=ep is draft,state=state['state'],known=state['known'],
                          choices={k:v[-2:] for k,v in state['decisions'].items()},threads=state['threads']))
    content=json.dumps(dict(title=data['title'],cast=data['cast'],facts=data['facts'],pages=pages),
                       ensure_ascii=False,allow_nan=False).replace('<','\\u003c')
    return Path(__file__).with_name('papan.html').read_text(encoding='utf8').replace('__EPISODES__',content)
