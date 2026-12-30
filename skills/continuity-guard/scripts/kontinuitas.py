"""Terapkan perubahan eksplisit dalam urutan frame pada salinan memori."""
from copy import deepcopy
from alur import check,fields,ident,text,validate


def require_known(state,who,fact,where):
    check(fact in state['facts'],f'{where} · fakta tidak terdaftar {fact}')
    check(fact in state['known'][who],f'{where} · {who} belum tahu {fact}. Tunjukkan sumbernya lebih dulu.')


def apply(state,episode):
    ep=episode
    validate(ep,state['cast'])
    no=ep['number']
    check(ep['series']==state['id'],'ID seri berbeda')
    check(no==state['last']+1,f"Harus melanjutkan E{state['last']+1:02}")
    work=deepcopy(state)
    # Dialog membaca pengetahuan pada awal frame. Kejadian baru berlaku sesudahnya.
    actions=[]
    for shot in ep['shots']:
        for event in shot.get('events',[]):
            check(isinstance(event,dict) and type(event.get('at')) is int and
                  shot['start']<=event['at']<shot['end'],'Frame kejadian di luar shot '+shot['id'])
            actions.append((event['at'],1,shot,event))
    for d in ep['lines']:
        shot=next(s for s in ep['shots'] if s['start']<=d['start']<s['end'])
        actions.append((d['start'],0,shot,d))
    changes=[]
    for frame,kind,shot,e in sorted(actions,key=lambda x:x[:2]):
        where=f"E{no:02}/{shot['id']}/f{frame}"
        def need(ok,msg):
            check(ok,where+' · '+msg)
        def present(who):
            need(who in shot['cast'],f'{who} tidak hadir di shot')
        if kind==0:
            present(e['role'])
            for fact in e.get('needs',[]):
                require_known(work,e['role'],fact,where+' '+e['id'])
            continue
        tag=e.get('type')
        required={'learn':'who fact evidence','choice':'who trait decision','set':'key old new evidence',
                  'expect':'key value','open':'thread question due','close':'thread evidence'}
        need(tag in required,'Jenis kejadian tidak dikenal')
        fields(e,'at type '+required[tag],{'learn':'source','choice':'why needs'}.get(tag,''))
        for key in required[tag].split():
            if key!='due':
                need(text(e[key]),'Isian kosong '+key)
        if tag in ('learn','choice'):
            who=e['who']
            present(who)
        if tag=='learn':
            fact=e['fact']
            need(fact in work['facts'],'Fakta tidak dikenal '+fact)
            if 'source' in e:
                present(e['source'])
                require_known(work,e['source'],fact,where)
            need(fact not in work['known'][who],f'{who} sudah tahu {fact}')
            work['known'][who][fact]=dict(origin=where,evidence=e['evidence'])
        elif tag=='choice':
            from_traits=work['cast'][who]['traits']
            needs=e.get('needs',[])
            need(isinstance(needs,list),'needs harus daftar fakta')
            for fact in needs:
                require_known(work,who,fact,where)
            need(e['trait'] in from_traits or text(e.get('why')),
                 f"Pilihan {who} di luar sifat {', '.join(from_traits)}. Isi why dengan motivasinya.")
            if 'why' in e:
                need(text(e['why']),'Motivasi kosong')
            work['decisions'][who].append(dict(origin=where,trait=e['trait'],decision=e['decision'],why=e.get('why')))
        elif tag in ('set','expect'):
            key=e['key']
            need(key in work['state'],'Keadaan tidak dikenal '+key)
            prev=work['state'][key]
            old=e['old'] if tag=='set' else e['value']
            need(prev['value']==old,f"{key} masih “{prev['value']}” dari {prev['origin']}, diminta “{old}”.")
            if tag=='set':
                need(old!=e['new'],'Nilai tidak berubah '+key)
                work['state'][key]=dict(value=e['new'],origin=where,evidence=e['evidence'])
        elif tag=='open':
            thread=e['thread']
            need(ident(thread) and thread not in work['threads'],'ID persoalan tidak sah atau ganda')
            need(type(e['due']) is int and e['due']>=no,'Tenggat salah')
            work['threads'][thread]=dict(question=e['question'],due=e['due'],origin=where)
        else:
            item=work['threads'].get(e['thread'])
            need(item is not None and 'closed' not in item,'Persoalan belum dibuka atau sudah selesai '+e['thread'])
            item.update(closed=where,resolution=e['evidence'])
        changes.append({'origin':where,**deepcopy(e)})
    work['last']=no
    work['history'].append(dict(number=no,title=ep['title'],ending=ep['shots'][-1]['result'],events=changes))
    return work
