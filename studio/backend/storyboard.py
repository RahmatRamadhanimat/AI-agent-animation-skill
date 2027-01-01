"""Susun naskah UTF-8 menjadi JSON rex-1 dengan mesin Storyboard di browser luring."""
import argparse
import json
from pathlib import Path
import sys
import tempfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from install import build


def compile_episode(args):
    from playwright.sync_api import sync_playwright
    if args.script.stat().st_size > 240000:
        raise ValueError('Batas naskah 60.000 karakter.')
    text = args.script.read_text(encoding='utf-8-sig')
    options = dict(style=args.style, tempo=args.tempo)
    if args.aspect:
        options['aspect'] = args.aspect
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
        html = Path(folder) / 'studio.html'
        build(html)
        browser = pw.chromium.launch(executable_path=args.browser,
                                     args=['--enable-webgl', '--enable-unsafe-swiftshader'])
        try:
            page = browser.new_page()
            page.set_default_timeout(90000)
            page.context.set_offline(True)
            page.set_content(html.read_text(encoding='utf8'))
            page.wait_for_function('window.isReady')
            page.evaluate('studio.size(360)')
            if args.base:
                if args.base.stat().st_size > 96000000:
                    raise ValueError('Proyek acuan melebihi 96 MB.')
                page.evaluate('text=>studio.load(JSON.parse(text))', args.base.read_text(encoding='utf-8-sig'))
            result = page.evaluate("""async ([text,options])=>{
              try {
                const p=studio.fromScript(text,options);
                await studio.load(p);
                return {json:JSON.stringify(p,null,2),warnings:studio.qc()};
              } catch(e) {return {error:e.message}}
            }""", [text, options])
        finally:
            browser.close()
    if 'error' in result:
        raise ValueError(result['error'])
    p = json.loads(result['json'])
    for message in result['warnings']:
        print('Periksa', message, file=sys.stderr)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with args.out.open('x', encoding='utf8') as dest:
        dest.write(result['json'])
    print(f"{len(p['board']['scenes'])} adegan, {len(p['shots'])} bidikan, "
          f"{len(p['lines'])} dialog, {p['frames']} frame. Tersimpan di {args.out}")


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('script', type=Path, help='Naskah TXT atau Markdown.')
    cli.add_argument('--base', type=Path, help='Gunakan pemeran dan rekaman dari proyek JSON ini.')
    cli.add_argument('--out', type=Path, required=True, help='Berkas JSON baru.')
    cli.add_argument('--style', choices=('dialog', 'faces', 'shoulder', 'smart'), default='dialog')
    cli.add_argument('--tempo', type=float, default=1.)
    cli.add_argument('--aspect', choices=('16:9', '9:16', '1:1', '4:5'))
    cli.add_argument('--browser', help='Lokasi Chromium lokal.')
    args = cli.parse_args()
    if args.out.exists() or args.out.suffix.lower() != '.json':
        cli.error('Gunakan nama JSON baru.')
    try:
        compile_episode(args)
    except (ValueError, OSError) as error:
        cli.error(str(error))
