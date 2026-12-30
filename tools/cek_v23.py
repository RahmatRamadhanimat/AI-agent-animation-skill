"""Audit pose dan pemutaran acak Kedai Sore melalui Chromium lokal."""
import argparse
import json
from pathlib import Path
import runpy

ROOT=Path(__file__).resolve().parents[1]
serve=runpy.run_path(str(ROOT/'skills/produksi-animasi/scripts/render.py'))['serve']


def check(root,browser=None):
    from playwright.sync_api import sync_playwright
    root=root.resolve()
    manifest=json.loads((root/'gerak-es.json').read_text(encoding='utf8'))
    expected=[h['frame'] for h in manifest['events']]
    if not expected:
        raise ValueError('Tidak ada benturan untuk diuji')
    errors=[]
    with serve(root) as base,sync_playwright() as pw:
        app=pw.chromium.launch(headless=True,executable_path=browser,
            args=['--enable-webgl','--enable-unsafe-swiftshader'])
        try:
            page=app.new_page(viewport={'width':640,'height':360})
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
            page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
            def local(route):
                if route.request.url.startswith(base+'/'):
                    route.continue_()
                else:
                    errors.append('Akses luar '+route.request.url)
                    route.abort()
            page.route('**/*',local)
            page.goto(base+'/index.html?clean=1')
            page.wait_for_function('window.isReady===true',timeout=45000)
            report=page.evaluate('window.auditScene()')
            if report['frames']!=manifest['frames'] or report['contacts']!=expected:
                errors.append('Timeline fisika dan halaman berbeda')
            if report['issues']:
                errors.append(str(report['issues'][:3]))
            def frame(f):
                actual=page.evaluate('t=>window.setAnimationTime(t)',f/manifest['fps'])
                if actual!=f:
                    errors.append('Gagal mencari frame '+str(f))
                return page.screenshot()
            before=frame(expected[0])
            frame(manifest['frames']-1)
            after=frame(expected[0])
            if before!=after:
                errors.append('Gambar benturan berubah setelah lompat waktu')
            if errors:
                raise RuntimeError(errors)
            report['seek']=True
            return report
        finally:
            app.close()


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('root',type=Path,nargs='?',default=ROOT/'local/demo-v23')
    cli.add_argument('--browser')
    args=cli.parse_args()
    print(json.dumps(check(args.root,args.browser),indent=2))
