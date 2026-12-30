"""Kunci profil suara tanpa menyalin audio atau transkrip pribadi. Python 3.10+."""
import argparse
import hashlib
import json
from pathlib import Path
import re


def digest(value):
    raw = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False)
    return hashlib.sha256(raw.encode('utf-8')).hexdigest()


def load(path):
    def pairs(items):
        obj = {}
        for key, value in items:
            if key in obj:
                raise ValueError(f'Kunci JSON ganda {key}')
            obj[key] = value
        return obj
    return json.loads(path.read_text(encoding='utf-8'), object_pairs_hook=pairs)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def local_file(root, file):
    require(isinstance(file, str) and file and not Path(file).is_absolute(), 'Gunakan nama berkas relatif')
    path = (root / file).resolve()
    require(path.is_relative_to(root.resolve()) and path.is_file(), 'Berkas lokal tidak tersedia dalam direktori proyek')
    return path


def fingerprint(path):
    data = load(path)
    require(isinstance(data, dict) and data, 'Pemeran kosong')
    profiles = {}
    for role, row in data.items():
        require(re.fullmatch('[a-z][a-z0-9-]{0,62}', role), 'ID pemeran tidak valid')
        fields = {'revision', 'language', 'engine', 'model', 'voice', 'style', 'settings'}
        require(isinstance(row, dict) and fields <= row.keys() <= fields | {'reference'}, 'Periksa atribut '+role)
        require(type(row['revision']) is int and row['revision'] > 0, 'Revisi tidak valid '+role)
        for k in fields - {'revision', 'settings'}:
            require(isinstance(row[k], str) and row[k].strip(), 'Nilai kosong '+role+'.'+k)
        require(isinstance(row['settings'], dict), 'Periksa parameter '+role)
        item = {k: digest(v) for k, v in sorted(row.items()) if k != 'reference'}
        if 'reference' in row:
            ref = row['reference']
            require(isinstance(ref, dict) and set(ref) == {'audio','transcript'}, 'Periksa acuan '+role)
            for k in ('audio', 'transcript'):
                path_ref = local_file(path.parent, ref[k])
                require(path_ref.stat().st_size > 0, 'Acuan kosong '+role)
                item['reference.'+k] = hashlib.sha256(path_ref.read_bytes()).hexdigest()
        profiles[role] = item
    return {'version':1, 'profiles':profiles}


def verify(snapshot, lock):
    require(isinstance(lock, dict) and lock.get('version') == 1 and
            isinstance(lock.get('profiles'), dict), 'Kunci suara tidak valid')
    changes = []
    a, b = snapshot['profiles'], lock['profiles']
    for role in sorted(a.keys() | b.keys()):
        if role not in a or role not in b:
            changes.append(role)
            continue
        require(isinstance(b[role], dict), 'Kunci suara rusak')
        for field in sorted(a[role].keys() | b[role].keys()):
            if a[role].get(field) != b[role].get(field):
                changes.append(role+'.'+field)
    require(not changes, 'Identitas suara berubah di '+', '.join(changes))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=['kunci','periksa'])
    parser.add_argument('profiles', type=Path)
    parser.add_argument('lock', type=Path)
    args = parser.parse_args()
    try:
        snap = fingerprint(args.profiles)
        if args.mode == 'kunci':
            args.lock.parent.mkdir(exist_ok=True, parents=True)
            with args.lock.open('x', encoding='utf-8') as f:
                f.write(json.dumps(snap, ensure_ascii=False, indent=2)+'\n')
        else:
            verify(snap, load(args.lock))
        print(args.mode, 'OK', ', '.join(snap['profiles']))
    except (OSError, KeyError, TypeError, ValueError) as ex:
        parser.error(str(ex))


if __name__ == '__main__':
    main()
