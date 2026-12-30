"""Baca episode yang disetujui, cek draf terpisah dan ekspor naskah produksi."""
import argparse
import json
from pathlib import Path
import sys
import tempfile

ROOT=Path(__file__).resolve().parents[1]
for name in ('story-intelligence','series-memory','continuity-guard','bang-story'):
    sys.path.insert(0,str(ROOT/'skills'/name/'scripts'))
from alur import check,dialogue,plan,script
from ingatan import actor_brief,board,brief,read,replay
from kontinuitas import apply
from rencana import susun


def write(path,obj):
    path.write_text(json.dumps(obj,indent=2,ensure_ascii=False)+'\n',encoding='utf8')


def export_ep(folder,ep,cast):
    data=plan(ep,cast)
    susun(data,folder)
    write(folder/'proyek.json',data)
    write(folder/'dialog.json',dialogue(ep))
    (folder/'naskah.md').write_text(script(ep,cast),encoding='utf8')


def build(source,out,until=None,draft=None,actor=None):
    check(not out.exists() and not out.is_symlink(),'Tujuan sudah ada. Pilih folder baru.')
    check(source.resolve() not in out.resolve().parents,'Letakkan hasil di luar sumber seri')
    check(not (draft and actor),'Kartu tokoh hanya memakai episode yang disetujui')
    if draft:
        check((source/'episode').resolve() not in draft.resolve().parents,'Simpan draf di luar episode resmi')
    state,episodes=replay(source,until)
    if draft:
        candidate=read(draft)
        proposed=apply(state,candidate)
    out.parent.mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        dest=Path(tmp)/'hasil'
        dest.mkdir()
        if actor:
            (dest/'tokoh.md').write_text(actor_brief(state,actor),encoding='utf8')
        else:
            write(dest/'memori.json',state)
            if episodes or draft:
                html=board(read(source/"seri.json"),episodes,candidate if draft else None)
                (dest/"papan.html").write_text(html,encoding="utf8")
            (dest/'lanjutan.md').write_text(brief(state),encoding='utf8')
            for ep in episodes:
                export_ep(dest/f"e{ep['number']:02}",ep,state['cast'])
            if draft:
                folder=dest/'draf'
                export_ep(folder,candidate,state['cast'])
                write(folder/'proyeksi.json',proposed)
                (folder/'setelah-draf.md').write_text('**Simulasi draf, belum disetujui.**\n\n'+brief(proposed),encoding='utf8')
        dest.rename(out)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',type=Path)
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--sampai',type=int,help='Nomor episode terakhir, 0 untuk keadaan awal')
    group=p.add_mutually_exclusive_group()
    group.add_argument('--draf',type=Path)
    group.add_argument('--tokoh',help='Hanya ekspor kartu satu tokoh')
    args=p.parse_args()
    try:
        build(args.source,args.out,args.sampai,args.draf,args.tokoh)
        print('Siap',args.out)
    except (ValueError,KeyError,TypeError,OSError) as e:
        p.error(str(e))
