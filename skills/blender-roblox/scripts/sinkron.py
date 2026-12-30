"""Baca daftar armature atau ekspor animasi biner dari server lokal RBXMonkey."""
import argparse
from http.client import HTTPConnection, HTTPException
import json
from pathlib import Path
from urllib.parse import quote_plus


def baca(port, rig=None):
    if not 1 <= port <= 65535:
        raise ValueError('Port di luar batas')
    path = '/list_armatures' if rig is None else '/export_animation/' + quote_plus(rig)
    conn = HTTPConnection('127.0.0.1',port,timeout=120)
    try:
        conn.request('GET', path)
        res = conn.getresponse()
        if res.status != 200:
            raise ValueError(f'RBXMonkey mengembalikan HTTP {res.status}')
        expected = 'application/json' if rig is None else 'application/octet-stream'
        if res.headers.get_content_type() != expected:
            raise ValueError(f'Format respons tidak sesuai. Perlu {expected}')
        data = res.read()
        if not data:
            raise ValueError('Respons kosong')
        return json.loads(data) if rig is None else data
    finally:
        conn.close()


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--port', type=int, default=31337)
    p.add_argument('--rig')
    p.add_argument('--out', type=Path)
    a = p.parse_args()
    if bool(a.rig) != bool(a.out) or a.rig is not None and not a.rig.strip():
        p.error('Gunakan --rig NAMA bersama --out FILE untuk menyimpan animasi')
    try:
        if not a.out:
            print(json.dumps(baca(a.port),ensure_ascii=False,indent=2))
            return
        if a.out.exists() or a.out.is_symlink():
            raise FileExistsError(f'{a.out} sudah ada')
        data = baca(a.port, a.rig)
        a.out.parent.mkdir(parents=True,exist_ok=True)
        with a.out.open('xb') as f:
            f.write(data)
        print(a.out,len(data),'byte')
    except (HTTPException, ValueError, OSError) as e:
        p.error(str(e))


if __name__ == '__main__':
    main()
