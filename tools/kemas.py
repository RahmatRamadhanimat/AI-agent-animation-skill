"""Kemas daftar modul demo lokal eksplisit. Tidak memproses masukan JavaScript bebas."""
import base64
import html
import json
import posixpath
import re


def bundle(src,dest,paths,data,namespace):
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
    licenses='\n'.join((src/k).read_text(encoding='utf8') for k in ['lib/LICENSE','lib/three/LICENSE'])
    page=(src/'index.html').read_text(encoding='utf8')
    start=page.index('<script type="importmap">')
    end=page.index('<header>')
    page=page[:start]+'<script type="importmap">'+json.dumps({'imports':imports})+'</script>\n'+page[end:]
    page=page.replace('<script type="module" src="adegan.mjs"></script>',
        '<template id="lisensi">'+html.escape(licenses)+'</template>\n'+
        '<script>window.'+namespace+'='+json.dumps(data).replace('<',r'\u003c')+'</script>\n'+
        '''<script type="module">import 'gang/adegan.mjs'</script>''')
    dest.parent.mkdir(parents=True,exist_ok=True)
    with dest.open('x',encoding='utf8') as f:
        f.write(page)
