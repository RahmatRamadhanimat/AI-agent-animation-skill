"""Temukan skill dan tautkan folder pilihan. Python 3.9+, tanpa dependensi."""
import argparse
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
def catalog():
    for p in sorted((ROOT/'skills').glob('*/SKILL.md')):
        head = p.read_text(encoding='utf-8').split('---',2)[1]
        name = re.search(r'^name: (.+)$',head,re.M).group(1)
        desc = re.search(r'^description: (.+)$',head,re.M).group(1)
        if name != p.parent.name or not re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*',name):
            raise ValueError(f'Nama skill tidak cocok di {p}')
        yield name,desc,p.parent

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('aksi',choices=['list','link'])
    parser.add_argument('nama',nargs='*')
    parser.add_argument('--dest',type=Path,help='Folder skill yang dikenali agen')
    parser.add_argument('--dry-run',action='store_true')
    args=parser.parse_args()
    items={k:(d,p) for k,d,p in catalog()}
    names=list(dict.fromkeys(args.nama or items.keys()))
    if set(names)-items.keys():
        parser.error('Tidak ditemukan: '+', '.join(sorted(set(names)-items.keys())))
    if args.aksi=='list':
        for name in names: print(f'{name:24} {items[name][0]}')
        return
    if args.dest is None: parser.error('Tentukan --dest untuk membuat tautan')
    dest=args.dest.expanduser().resolve()
    if dest==ROOT/'skills' or ROOT/'skills' in dest.parents:
        parser.error('Pilih folder tujuan di luar folder sumber skills')
    if 'zach-3d-films' in names and 'zach-d-films' not in names: names.append('zach-d-films')
    if not args.dry_run: dest.mkdir(parents=True,exist_ok=True)
    status=0
    for name in names:
        src=items[name][1]
        dst=dest/name
        if dst.is_symlink() and dst.resolve()==src:
            print('Aktif',dst)
        elif dst.is_symlink() or dst.exists():
            print('Dilewati karena tujuan telah terisi',dst,file=sys.stderr)
            status=1
        elif args.dry_run: print('Rencana',dst,'->',src)
        else:
            try: dst.symlink_to(src,target_is_directory=True)
            except OSError as e:
                print(e,'Buka SKILL.md langsung jika tautan tidak didukung.',file=sys.stderr)
                status=1
            else: print('Tertaut',dst)
    return status
if __name__=='__main__': sys.exit(main())
