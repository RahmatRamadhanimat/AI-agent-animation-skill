"""Laporan baca-saja untuk adegan Blender aktif."""
import argparse, json, sys
from pathlib import Path
import bpy

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--out',type=Path,required=True)
a=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
s=bpy.context.scene
fps=s.render.fps/s.render.fps_base
report={'fps':fps,'awal':s.frame_start,'akhir':s.frame_end,'frame':s.frame_end-s.frame_start+1,'rig':[],'catatan':[]}
for ob in s.objects:
    if ob.type!='ARMATURE': continue
    bones=ob.data.bones
    action=ob.animation_data.action if ob.animation_data else None
    if not action: report['catatan'].append(f'{ob.name} tidak memiliki Action aktif. Periksa NLA.')
    if any(abs(v-1)>1e-4 for v in ob.scale):report['catatan'].append(f'Periksa skala {ob.name} sebelum transfer.')
    report['rig'].append({'nama':ob.name,'skala':list(ob.scale),'root':[b.name for b in bones if b.parent is None],
        'action':action.name if action else None,'rentang':list(action.frame_range) if action else None,
        'tulang':[{'nama':b.name,'induk':b.parent.name if b.parent else None,'panjang':b.length,
                   'rest':[list(row) for row in b.matrix_local]} for b in bones]})
if not report['rig']:report['catatan'].append('Tidak ada armature di scene aktif.')
a.out.parent.mkdir(exist_ok=True,parents=True)
a.out.write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf-8')
print(a.out,len(report['rig']),'rig')
