"""Baca daftar sumber atau ambil revisi aslinya ke local/sumber tanpa menjalankan kode sumber."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def sumber():
    return json.loads((ROOT/'sources.lock.json').read_text(encoding='utf8'))


def ambil(nama, spec):
    url, sha = spec['repo'], spec['commit']
    if not re.fullmatch(r'[\w.-]+/[\w.-]+', url) or not re.fullmatch('[a-f0-9]{40}', sha):
        raise ValueError('Nama repositori atau revisi tidak valid')
    parent = ROOT/'local'/'sumber'
    parent.mkdir(parents=True, exist_ok=True)
    target = parent/nama
    if target.exists() or target.is_symlink():
        raise FileExistsError(f'Tujuan sudah ada dan dilewati {target}')
    with tempfile.TemporaryDirectory(dir=parent) as d:
        wd = Path(d)/'checkout'
        subprocess.run(['git','init','-q',str(wd)],check=True)
        git = ['git','-C',str(wd)]
        subprocess.run(git+['remote','add','origin','https://github.com/'+url+'.git'],check=True)
        subprocess.run(git+['fetch','--no-tags','--depth=1','origin',sha],check=True)
        if subprocess.check_output(git+['rev-parse','FETCH_HEAD'],text=True).strip()!=sha:
            raise ValueError('Revisi yang diambil berbeda dari sumber terkunci')
        subprocess.run(git+['checkout','-q','--detach',sha],check=True)
        wd.rename(target)
    print(target, sha)


if __name__ == '__main__':
    data = sumber()
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('nama',nargs='?',choices=sorted(data))
    args = p.parse_args()
    if args.nama:
        try:
            ambil(args.nama,data[args.nama])
        except (OSError,ValueError,subprocess.CalledProcessError) as e:
            p.error(str(e))
    else:
        for name,item in data.items():
            print(name,item['repo'],item['commit'])
