"""Kemas demo V2.7 beserta lisensi menjadi satu HTML yang bisa dibuka luring."""
import argparse
import base64
import html
import json
from pathlib import Path
import posixpath
import re
from tempfile import TemporaryDirectory
from demo_v27 import build, SOURCE


def pack(dest, scene=SOURCE/'gang.json', lock=None):
    # Daftar tetap agar file lain dalam proyek tidak ikut dipublikasikan.
    paths=['adegan.mjs','aset.mjs','model.mjs','bentur.mjs','gerak.mjs','profil.mjs',
           'lib/avatar.js','lib/codetex.js','lib/hair.js','lib/kit.js',
           'lib/three/three.module.js','lib/three/three.core.js',
           'lib/three/addons/geometries/RoundedBoxGeometry.js']
    with TemporaryDirectory() as tmp:
        src=Path(tmp)/'film'
        build(src,scene,lock)
        imports={}
        for path in paths:
            def replace(m):
                name=m[1]
                if name=='three':
                    name='lib/three/three.module.js'
                elif name.startswith('three/addons/'):
                    name='lib/'+name
                else:
                    name=posixpath.normpath(posixpath.join(posixpath.dirname(path),name))
                if name not in paths:
                    raise ValueError('Impor baru di '+path+' menuju '+name)
                return "from 'gang/"+name+"'"
            code=(src/path).read_text(encoding='utf8')
            code=re.sub(r"""\bfrom\s+['"]([.a-zA-Z0-9/_-]+)['"]""",replace,code)
            imports['gang/'+path]='data:text/javascript;base64,'+base64.b64encode(code.encode()).decode()
        data={k:json.loads((src/(k+'.json')).read_text(encoding='utf8')) for k in ['gang','jalu','nara']}
        licenses='\n'.join((src/k).read_text(encoding='utf8') for k in ['lib/LICENSE','lib/three/LICENSE'])
        page=(src/'index.html').read_text(encoding='utf8')
        start=page.index('<script type="importmap">')
        end=page.index('<header>')
        page=page[:start]+'<script type="importmap">'+json.dumps({'imports':imports})+'</script>\n'+page[end:]
        page=page.replace('<script type="module" src="adegan.mjs"></script>',
            '<template id="lisensi">'+html.escape(licenses)+'</template>\n'+
            '<script>window.gangData='+json.dumps(data).replace('<',r'\u003c')+'</script>\n'+
            '''<script type="module">import 'gang/adegan.mjs'</script>''')
        dest.parent.mkdir(parents=True,exist_ok=True)
        with dest.open('x',encoding='utf8') as f:
            f.write(page)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--scene',type=Path,default=SOURCE/'gang.json')
    p.add_argument('--lock',type=Path)
    args=p.parse_args()
    pack(args.out,args.scene,args.lock)
    print('Siap',args.out)
