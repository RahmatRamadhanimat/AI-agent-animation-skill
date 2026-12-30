"""Validasi kontrak shot dan rangkum semua pelanggaran dalam urutan frame."""
import math


def number(x):
    return type(x) in (int,float) and math.isfinite(x)


def validate(plan):
    for key in ('frames','fps'):
        if type(plan[key]) is not int or plan[key]<=0:
            raise ValueError(key)
    m=plan['margin']
    if not isinstance(m,list) or len(m)!=4 or not all(number(v) and 0<=v<.5 for v in m):
        raise ValueError('Margin harus empat angka antara 0 dan kurang dari 0,5')
    cursor=0
    seen=set()
    for shot in plan['shots']:
        name=shot['id']
        if not isinstance(name,str) or not name.strip() or name in seen:
            raise ValueError('Nama shot kosong atau ganda')
        seen.add(name)
        if type(shot['start']) is not int or shot['start']!=cursor or type(shot['end']) is not int or shot['end']<=cursor:
            raise ValueError('Celah atau tumpang tindih di '+name)
        cursor=shot['end']
        keys=shot['focus']
        if not isinstance(keys,list) or not keys or not all(isinstance(k,str) and k.strip() for k in keys) or len(set(keys))!=len(keys):
            raise ValueError('Periksa daftar fokus '+name)
        zoom,bottom=shot.get('zoom',1),shot.get('bottom',.06)
        if not number(zoom) or not .5<=zoom<=2 or not number(bottom) or not 0<=bottom<=.45:
            raise ValueError('Pengaturan di luar batas '+name)
    if cursor!=plan['frames']:
        raise ValueError('Shot tidak menutup seluruh timeline')


def inspect(plan,rows):
    validate(plan)
    if len(rows)!=plan['frames']:
        raise ValueError('Jumlah rekaman frame tidak lengkap')
    l,t,r,b=plan['margin']
    issues=[]
    for shot in plan['shots']:
        for f in range(shot['start'],shot['end']):
            row=rows[f]
            if type(row['frame']) is not int or row['frame']!=f:
                raise ValueError('Indeks frame tidak sesuai '+str(f))
            def fail(kind,name,**detail):
                issues.append(dict(frame=f,shot=shot['id'],kind=kind,name=name,**detail))
            if not isinstance(row['tembus'],list) or not isinstance(row['fokus'],list):
                raise ValueError('Data pose tidak valid')
            for contact in row['tembus']:
                fail('tembus',contact['a'],contact=contact)
            for key in dict.fromkeys(shot['focus']+row['fokus']):
                rect=row['kotak'].get(key)
                if key not in row['fokus'] or rect is None:
                    fail('hilang',key)
                    continue
                if not isinstance(rect,list) or len(rect)!=4 or not all(map(number,rect)):
                    raise ValueError('Koordinat tidak valid '+key)
                x,y,X,Y=rect
                if not (x<X and y<Y):
                    raise ValueError('Ukuran kotak tidak valid '+key)
                sides=[k for k,v in zip(('kiri','atas','kanan','bawah'),(x-l,y-t,1-r-X,1-b-Y)) if v<=0]
                if sides:
                    fail('margin',key,sides=sides,rect=rect)
    return dict(frames=len(rows),failed=len({e['frame'] for e in issues}),issues=issues)
