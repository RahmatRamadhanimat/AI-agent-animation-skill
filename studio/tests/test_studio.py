"""Uji fitur opsional. Jalankan dari akar repo dengan Chromium Playwright."""
import os
import shutil
import subprocess
from pathlib import Path
import sys
import tempfile
import unittest

STUDIO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(STUDIO))
from install import build


class Studio(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name)/'Rex.html'
        build(self.path)

    def test_kemas(self):
        page = self.path.read_text(encoding='utf8')
        self.assertIn('data:text/javascript;base64,', page)
        self.assertIn('Vanilagy', page)
        self.assertNotIn('src="adegan.mjs"', page)
        with self.assertRaises(FileExistsError):
            build(self.path)

    @unittest.skipUnless(shutil.which('ffprobe'), 'Perlu ffprobe untuk memeriksa paket MP4')
    def test_waktu_audio_mp4(self):
        """Mencegah dua paket Opus memakai waktu yang sama di sekitar 4,5 detik."""
        from playwright.sync_api import sync_playwright
        from qc_v24 import serve
        with serve(self.path.parent) as base, sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                   args=['--enable-webgl', '--enable-unsafe-swiftshader'])
            p = b.new_page()
            p.goto(base+'/'+self.path.name)
            p.wait_for_function('window.isReady===true', timeout=60000)
            if not p.evaluate('''async()=>!!window.AudioEncoder && !!window.VideoEncoder &&
                    (await VideoEncoder.isConfigSupported({codec:'avc1.42001f',
                       width:512,height:288,bitrate:884736,framerate:24})).supported'''):
                self.skipTest('WebCodecs H.264 tidak tersedia')
            # Pakai audio lengkap dan gambar sederhana agar uji muxer cepat.
            with p.expect_download() as download:
                p.evaluate("""async()=>{
                    const {mp4,download}=await import('gang/media.mjs');
                    const canvas=document.createElement('canvas');
                    canvas.width=512;canvas.height=288;
                    const ctx=canvas.getContext('2d');
                    const data=new Float32Array(Uint8Array.from(atob(studio.sound()),c=>c.charCodeAt(0)).buffer);
                    const blob=await mp4(canvas,f=>ctx.fillText(''+f,10,10),data,()=>{},()=>false);
                    download(blob,'test.mp4');
                }""")
            dest=self.path.with_suffix('.mp4')
            download.value.save_as(dest)
            b.close()
        pts = subprocess.check_output(['ffprobe','-v','error','-select_streams','a:0',
            '-show_entries','packet=pts_time','-of','csv=p=0',str(dest)], text=True)
        times = [float(t.split(',')[0]) for t in pts.splitlines() if t.strip()]
        self.assertGreater(len(times),300)
        self.assertTrue(all(b > a for a,b in zip(times,times[1:])))
        self.assertAlmostEqual(times[-1],7.5,delta=.04)

    def test_editor(self):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                   args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p = b.new_page()
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)[:180]))
            p.on('request', lambda r: errors.append(r.url[:100]) if r.url.startswith('http') else None)
            p.context.set_offline(True)
            p.set_content(self.path.read_text(encoding='utf8'), timeout=90000)
            p.wait_for_function('window.isReady===true', timeout=60000)
            self.assertEqual(p.evaluate('studio.qc()'), [])
            self.assertEqual(p.evaluate('atob(studio.sound()).length'), 180*8000)
            self.assertTrue(p.evaluate('''()=>{
                const a=studio.frame(25), b=studio.frame(120);
                return a.length>5000 && a!==b && a===studio.frame(25)
            }'''))
            p.evaluate('setAnimationTime(2)')
            p.select_option('#action','sapa')
            self.assertEqual(p.evaluate('studio.project().objects[0].keys[1].f'),48)
            p.click('#undo')
            self.assertEqual(p.evaluate('studio.project().objects[0].keys.length'),1)
            p.click('#redo')
            p.click('#cut')
            self.assertEqual(p.evaluate('studio.project().shots[2].f'),48)
            p.click('#add')
            p.click('#add-pot')
            p.click('#add')
            p.click('#actor1')
            p.select_option('#style','bun')
            p.click('#line')
            self.assertIn('tanpa rekaman',p.evaluate('studio.qc().join(" ")'))
            p.click('[data-tab=mix]')
            p.select_option('#set','Lapangan')
            p.select_option('#look','Malam')
            p.click('#skills')
            self.assertEqual(p.locator('#library a').count(),46)
            p.click('#close')
            original=p.evaluate('JSON.stringify(studio.project())')
            with p.expect_download() as file:
                p.click('#save')
            path=self.path.with_suffix('.json')
            file.value.save_as(path)
            p.click('#new')
            p.click('#yes')
            p.wait_for_function('!studio.project().objects.length')
            with p.expect_file_chooser() as picker:
                p.click('#open')
            picker.value.set_files(str(path))
            p.wait_for_function('studio.project().objects.length===7')
            self.assertTrue(p.evaluate('s=>JSON.stringify(studio.project())===s', original))
            self.assertTrue(p.evaluate('''async()=>{
                const saved=studio.project();
                for(const invalid of [{fps:30},{shots:[]},{objects:[{...saved.objects[2],actor:{}}]}]){
                    try{await studio.load({...saved,...invalid});return false}catch{}
                }
                return JSON.stringify(saved)===JSON.stringify(studio.project());
            }'''))
            self.assertEqual(errors,[])
            b.close()

    def test_stabilitas(self):
        """Periksa jalur yang sebelumnya lolos walau pembicara tidak terlihat."""
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                         args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p = browser.new_page(viewport={'width':1440,'height':900})
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)[:200]))
            p.context.set_offline(True)
            p.set_content(self.path.read_text(encoding='utf8'), timeout=90000)
            p.wait_for_function('window.isReady', timeout=90000)
            p.evaluate('studio.setQuality("low")')
            result = p.evaluate("""async()=>{
              const {poseAt,issues}=await import('gang/proyek.mjs');
              const {parseCharacterJson,exportCharacterJson,charToObject}=await import('gang/karakter.mjs');
              const original=studio.project(), checks={};
              const a=original.objects[0].keys[0];
              checks.scales=[1,8,.1].every(scale=>{
                const keys=[{...a,scale,easing:'elastic'},{...a,scale:scale===.1?8:.1,f:24}];
                return Array.from({length:25},(_,f)=>poseAt({keys},f).scale).every(x=>x>=.1&&x<=8);
              });
              const bagas=studio.library().find(x=>x.name==='Bagas');
              bagas.voiceProfile.voiceId='demoBagas001';
              const model=charToObject(parseCharacterJson(exportCharacterJson(bagas)),'jalu');
              const project=structuredClone(original);
              project.objects[0].characterMeta=model.characterMeta;
              checks.voice=issues(project).some(m=>m.includes('Voice ID'));
              for(const cue of project.lines)if(cue.role==='jalu')cue.voiceId='demoBagas001';
              project.aspect='9:16';
              await studio.load(project);
              checks.id=studio.voicePlan()[0].voiceId;
              checks.auto=studio.qc();
              project.shots[0].framing='manual';
              await studio.load(project);
              checks.crop=studio.qc().some(m=>m.includes('area aman'));
              const test=structuredClone(original);
              test.frames=24;test.shots=[{...test.shots[0],framing:'manual'}];test.lines=[];
              test.objects=[test.objects[0],{id:'bus',type:'angkot',name:'Angkot',visible:true,
                keys:[{...a,x:-.85,y:-1.9,z:0}]}];
              await studio.load(test);
              checks.blocked=studio.qc().some(m=>m.includes('tertutup'));
              test.objects[1].keys[0].y=-.12;
              await studio.load(test);
              checks.collision=studio.qc().some(m=>m.includes('bertabrakan'));
              test.objects[1]={...original.objects[3],hold:{actor:'jalu',side:'R'}};
              test.objects[0].keys[0].action='sapa';
              await studio.load(test);
              studio.size(360);
              const snapshot=studio.frame(12);
              studio.frame(1);
              checks.seek=snapshot===studio.frame(12);
              return checks;
            }""")
            self.assertEqual(result,dict(scales=True,voice=True,id='demoBagas001',auto=[],
                                         crop=True,blocked=True,collision=True,seek=True))
            # Gunakan waktu audio terkendali. Putaran berikut harus menggambar frame 1.
            frames = p.evaluate("""()=>{
              let now=0, callback;
              const old=window.requestAnimationFrame;
              window.requestAnimationFrame=cb=>{callback=cb};
              window.AudioContext=class {
                get currentTime(){return now}
                resume(){}
                createBuffer(){return {copyToChannel(){}}}
                createBufferSource(){return {connect(){},start(){},stop(){}}}
              };
              const click=id=>document.getElementById(id).click();
              click('loop');click('play');
              const frames=[];
              for(const t of [.25,1.01,1.06,2.02,2.07]){
                now=t;const fn=callback;callback=null;fn?.();
                frames.push(document.querySelector('#frame').textContent.split(' ')[1]);
              }
              click('play');window.requestAnimationFrame=old;
              return frames;
            }""")
            self.assertEqual(frames,['6','0','1','0','1'])
            self.assertEqual(errors,[])
            browser.close()

    def test_v45_creator(self):
        """Variasi per gaya, ekspor, impor, naskah dan pelestarian audio."""
        import json
        from playwright.sync_api import sync_playwright
        demo=json.loads((STUDIO.parent/'examples/studio/Lima-Tampilan.json').read_text())
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                      args=['--enable-webgl','--enable-unsafe-swiftshader'])
            page=browser.new_page(viewport={'width':1440,'height':980})
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)[:160]))
            page.set_default_timeout(120000)
            page.context.set_offline(True)
            page.set_content(self.path.read_text(encoding='utf8'))
            page.wait_for_function('window.isReady')
            page.evaluate('studio.size(360)')
            page.evaluate('window.beforeSound=studio.sound()')
            page.evaluate('d=>studio.load(d)',demo)
            self.assertEqual(page.evaluate('studio.qc()'),[])
            page.click('#open-creator')
            page.click('[data-cc-tab="variasi"]')
            page.select_option('#cc-visual','minecraft')
            page.click('[data-preset="1"]')
            page.select_option('#cc-design-build','ramping')
            page.select_option('#cc-visual','flatink')
            page.click('#cc-reset-design')
            page.select_option('#cc-visual','minecraft')
            self.assertEqual(page.input_value('#cc-design-build'),'ramping')
            self.assertEqual(page.input_value('#cc-design-extra'),'pita')
            self.assertEqual(page.evaluate('studio.project()'),demo)
            with page.expect_download() as downloaded:
                page.click('#creator-export')
            page.click('#cc-reset-design')
            with page.expect_file_chooser() as chooser:
                page.click('#creator-import')
            chooser.value.set_files(downloaded.value.path())
            page.wait_for_function("document.querySelector('#cc-design-build')?.value==='ramping'")
            page.check('#cc-use-style')
            page.click('#cc-apply')
            page.wait_for_function("studio.project().visualStyle==='minecraft'")
            saved=page.evaluate('studio.project()')
            look=saved['objects'][0]['wardrobe']
            self.assertNotIn('flatink',look)
            self.assertEqual(look['minecraft']['extra'],'pita')
            self.assertEqual(look['roblox'],demo['objects'][0]['wardrobe']['roblox'])
            self.assertEqual(saved['objects'][1],demo['objects'][1])
            self.assertEqual(page.evaluate("studio.fromScript(studio.exampleScript).objects.find(o=>o.id==='jalu').wardrobe"),look)
            frame=page.evaluate('studio.frame(121)')
            page.evaluate('d=>studio.load(d)',dict(saved,visualStyle='flatink'))
            self.assertNotEqual(page.evaluate('studio.frame(121)'),frame)
            page.evaluate('d=>studio.load(d)',saved)
            self.assertEqual(page.evaluate('studio.frame(121)'),frame)
            self.assertTrue(page.evaluate('studio.sound()===beforeSound'))
            self.assertTrue(page.evaluate("""async()=>{
              const bad=studio.project();bad.objects[0].wardrobe.minecraft.hair='??';
              try{await studio.load(bad)}catch(e){return /variasi/.test(e.message)}
              return false
            }"""))
            self.assertEqual(errors,[])
            browser.close()

    def test_v44_rig(self):
        """Proporsi aktor, oper cangkir, simpan ulang dan penggunaan lintas episode."""
        import json
        from playwright.sync_api import sync_playwright
        demo=json.loads((STUDIO.parent/'examples/studio/Dua-Postur.json').read_text())
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                      args=['--enable-webgl','--enable-unsafe-swiftshader'])
            page=browser.new_page(viewport={'width':1440,'height':980})
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)[:160]))
            page.set_default_timeout(120000)
            page.context.set_offline(True)
            page.set_content(self.path.read_text(encoding='utf8'))
            page.wait_for_function('window.isReady')
            page.evaluate('studio.size(360)')
            page.evaluate('window.beforeRig=studio.sound()')
            page.evaluate('d=>studio.load(d)',demo)
            self.assertTrue(page.evaluate('studio.sound()===beforeRig'))
            self.assertEqual(page.evaluate('studio.qc()'),[])
            self.assertIsNone(page.evaluate('studio.checkHands()'))
            self.assertTrue(page.evaluate("""()=>{
              const hand=f=>studio.physics(f).interactions[0];
              return hand(67).owner==='nara' && hand(94).owner==='jalu' &&
                [15,67,94].every(f=>hand(f).hands.filter(h=>h.contact).every(h=>h.gap<.003))
            }"""))
            image=page.evaluate('studio.frame(94)')
            page.evaluate('studio.frame(15)')
            self.assertEqual(page.evaluate('studio.frame(94)'),image)
            page.click('#open-creator')
            page.click('[data-cc-tab="rig"]')
            page.select_option('#cc-rig','ramping')
            page.fill('#cc-rig-head','1.17')
            page.dispatch_event('#cc-rig-head','change')
            page.click('#cc-apply')
            page.wait_for_function('studio.project().objects[0].rigSpec.head===1.17')
            spec={'profile':'ramping','head':1.17}
            self.assertEqual(page.evaluate('studio.project().objects[0].rigSpec'),spec)
            self.assertEqual(page.evaluate("studio.fromScript(studio.exampleScript).objects.find(o=>o.id==='jalu').rigSpec"),spec)
            page.click('#undo')
            page.wait_for_function("studio.project().objects[0].rigSpec.profile==='atlet'")
            self.assertEqual(page.evaluate('studio.project()'),demo)
            self.assertTrue(page.evaluate("""async()=>{
              const bad=studio.project();bad.objects[1].rigSpec.arm=-1;
              try{await studio.load(bad)}catch(e){return /Panjang lengan/.test(e.message)}
              return false
            }"""))
            self.assertEqual(page.evaluate('studio.project()'),demo)
            self.assertEqual(errors,[])
            browser.close()

    def test_v43_gaya(self):
        """Lima render, audio identik, peralihan bolak-balik dan riwayat."""
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                      args=['--enable-webgl','--enable-unsafe-swiftshader'])
            page=browser.new_page(viewport={'width':1350,'height':940})
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)[:160]))
            page.set_default_timeout(120000)
            page.context.set_offline(True)
            page.set_content(self.path.read_text(encoding='utf8'))
            page.wait_for_function('window.isReady')
            page.evaluate('studio.size(360)')
            original=page.evaluate('studio.project()')
            page.evaluate('window.soundBefore=studio.sound()')
            ref=page.evaluate('studio.frame(121)')
            page.click('[data-tab="mix"]')
            page.select_option('#visualStyle','flatink')
            page.wait_for_function('studio.project().visualStyle==="flatink"')
            self.assertEqual(page.evaluate('studio.fromScript(studio.exampleScript).visualStyle'),'flatink')
            self.assertEqual(page.evaluate('studio.project()'),dict(original,visualStyle='flatink'))
            page.click('#undo')
            page.wait_for_function('studio.project().visualStyle===undefined')
            self.assertEqual(page.evaluate('studio.project()'),original)
            page.click('#redo')
            page.wait_for_function('studio.project().visualStyle==="flatink"')
            styles=page.evaluate('Object.keys(studio.visualStyles)')
            self.assertEqual(styles,['roblox','low-poly','minecraft','cartoon-world','flatink'])
            results={}
            for style in styles+['roblox']:
                data=dict(original,visualStyle=style)
                page.evaluate('p=>studio.load(p)',data)
                page.evaluate('studio.size(360)')
                self.assertEqual(page.evaluate('studio.project()'),data)
                self.assertTrue(page.evaluate('studio.sound()===soundBefore'))
                image=page.evaluate('studio.frame(121)')
                self.assertGreater(len(image),5000)
                if style=='roblox':
                    self.assertEqual(image,ref)
                results[style]=image
            self.assertEqual(len(set(results.values())),5)
            self.assertTrue(page.evaluate("""async()=>{
              try{await studio.load({...studio.project(),visualStyle:'__proto__'})}
              catch(e){return /Gaya visual/.test(e.message)}
              return false
            }"""))
            self.assertFalse(errors)
            browser.close()

    def test_v42_interaksi(self):
        """Kontak telapak, giliran memegang, konflik dan draf editor."""
        from playwright.sync_api import sync_playwright
        import json
        examples=STUDIO.parent/'examples/studio'
        demo=json.loads((examples/'Salam-dan-Kopi.json').read_text())
        single=json.loads((examples/'Nara-Mengambil-Kopi.json').read_text())
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                      args=['--enable-webgl','--enable-unsafe-swiftshader'])
            page=browser.new_page(viewport={'width':1350,'height':940})
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)[:160]))
            page.set_default_timeout(120000)
            page.context.set_offline(True)
            page.set_content(self.path.read_text(encoding='utf8'))
            page.wait_for_function('window.isReady')
            page.evaluate('studio.size(360)')
            original=page.evaluate('studio.project()')
            page.click('#interaction-studio')
            page.click('#ix-add')
            page.click('#ix-apply')
            self.assertIn('jangkauan',page.inner_text('#ix-info'))
            page.click('#ix-cancel')
            self.assertEqual(page.evaluate('studio.project()'),original)
            page.click('#interaction-studio')
            page.click('#ix-demo')
            page.wait_for_selector('#ix-mark2')
            page.select_option('#ix-b','nara')
            self.assertTrue(page.is_disabled('#ix-apply'))
            page.select_option('#ix-b','jalu')
            page.click('#ix-mark2')
            self.assertIn('Jalu memegang',page.inner_text('#ix-read'))
            page.click('#ix-apply')
            page.wait_for_function('studio.project().interactions?.length===2')
            self.assertEqual(page.evaluate('studio.project()'),demo)
            checks=page.evaluate("""async()=>{
              const {validate}=await import('gang/proyek.mjs');
              const bad=[
                (p,v)=>v.finish=v.touch,(p,v)=>v.a=v.b,(p,v)=>v.prop='meja',
                (p,v)=>p.objects[0].visible=false,(p,v)=>v.right='Z',
                (p,v)=>p.interactions.push({...p.interactions[0]}),
                (p,v)=>p.objects[3].hold={actor:'jalu',side:'R'},
                (p,v)=>p.interactions[0].finish=p.frames
              ].every(fn=>{
                const d=studio.project();fn(d,d.interactions[1]);
                try{validate(d);return false}catch{return true}
              });
              const states=Array.from({length:180},(_,f)=>studio.physics(f));
              const owner=f=>states[f].bodies.find(t=>t.id==='kopi').heldBy;
              const grips=f=>states[f].interactions[0].hands.filter(h=>h.contact);
              const cup=f=>states[f].bodies.find(t=>t.id==='kopi').position;
              const before=studio.frame(94);studio.frame(15);
              return [bad,states.every(t=>!t.contacts.length),
                grips(15).length===2,grips(94).length===2,
                states.every(t=>t.interactions.every(e=>!e.error&&e.hands.every(h=>!h.contact||h.gap<.003))),
                !owner(66),owner(67)==='nara',owner(93)==='nara',owner(94)==='jalu',owner(179)==='jalu',
                Math.hypot(...cup(94).map((x,i)=>x-cup(93)[i]))<.02,before===studio.frame(94)];
            }""")
            self.assertTrue(all(checks),checks)
            self.assertEqual(page.evaluate('studio.qc()'),[])
            page.click('#undo')
            self.assertEqual(page.evaluate('studio.project()'),original)
            page.evaluate('d=>studio.load(d)',single)
            self.assertIsNone(page.evaluate('studio.checkHands()'))
            self.assertEqual(page.evaluate('studio.qc()'),[])
            self.assertEqual(page.evaluate('studio.physics(67).interactions[0].owner'),'nara')
            page.click('#interaction-studio')
            page.click('#ix-remove')
            page.click('#ix-apply')
            self.assertFalse(page.evaluate('!!studio.project().interactions'))
            self.assertEqual(errors,[])
            browser.close()

    def test_v41_sutradara(self):
        """Uji antisipasi, cakupan, pelestarian audio dan kamera per adegan."""
        import json
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b=pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                 args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p=b.new_page(viewport={'width':1350,'height':940})
            p.set_default_timeout(120000)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)[:150]))
            p.context.set_offline(True)
            p.set_content(self.path.read_text(encoding='utf8'))
            p.wait_for_function('window.isReady')
            p.evaluate('studio.size(360)')
            result=p.evaluate(r"""async()=>{
              const {validate,poseAt}=await import('gang/proyek.mjs');
              const {planScenes}=await import('gang/sinematik.mjs');
              const make=studio.fromScript;
              const group=make('Jalu: Apa?\nNara: Ini.\n\nNara: Itu?\nRaka: Bukan.\n\nJalu: Ya.\nRaka: Ah!\nNara: Hai.');
              const [a,b,c]=group.board.scenes;
              const saved=JSON.stringify(group);
              const all=planScenes(group,{style:'smart'},poseAt);
              const only=planScenes(group,{style:'smart',scene:b.f},poseAt);
              const outside=x=>JSON.stringify(x.filter(s=>s.f<b.f||s.f>=c.f));
              const rejected=fn=>{try{fn();return false}catch{return true}};
              const bad=structuredClone(group);bad.shots=all.shots;bad.shots[0].director.smart='yes';
              const crossing=structuredClone(group);crossing.lines[1].end=b.f+1;
              const q=make(studio.exampleScript);
              await studio.load(q);
              const d=studio.planScenes();
              const smart=make(studio.exampleScript,{style:'smart'});
              return [JSON.stringify(group)===saved,all.changed.join()===[0,b.f].join(),
                only.changed.join()===String(b.f),outside(group.shots)===outside(only.shots),
                rejected(()=>validate(bad)),rejected(()=>planScenes(crossing,{style:'smart'},poseAt)),
                rejected(()=>studio.planScenes({scene:0})),rejected(()=>studio.planScenes({scene:44})),
                d.changed.join()==='43',d.shots.some(s=>s.f===139&&s.director.kind==='reaction-a'),
                d.shots.filter(s=>s.director).every(s=>s.director.smart&&s.director.side===1),
                JSON.stringify(d.shots)===JSON.stringify(smart.shots),
                JSON.stringify(q.lines)===JSON.stringify(smart.lines)];
            }""")
            self.assertTrue(all(result),result)
            original=p.evaluate('studio.project()')
            p.click('[data-tab="camera"]')
            p.click('#plan-camera')
            self.assertIn('6 frame',p.inner_text('#dir-reason'))
            p.select_option('#dir-scene','0')
            self.assertTrue(p.is_disabled('#apply-director'))
            p.select_option('#dir-scene','43')
            p.click('#dir-play')
            p.wait_for_function("Number(document.querySelector('#shot-range').value)>152")
            p.click('#cancel-director')
            self.assertEqual(p.evaluate('studio.project()'),original)
            p.click('#plan-camera')
            p.click('#apply-director')
            p.wait_for_function('studio.project().shots[1].director.smart===true')
            directed=p.evaluate('studio.project()')
            self.assertEqual({**directed,'shots':original['shots']},original)
            self.assertTrue(p.evaluate("""()=>{
              const a=studio.frame(143),act=studio.acting('jalu',143);
              studio.frame(221);
              return act.anticipation>.75&&!act.speaking&&studio.acting('jalu',155).anticipation===0&&
                studio.frame(143)===a
            }"""))
            p.click('#undo')
            p.wait_for_function('!studio.project().shots[1].director.smart')
            self.assertEqual(p.evaluate('studio.project()'),original)
            demo=json.loads((STUDIO.parent/'examples/studio/Kopi-Sinematik.json').read_text())
            self.assertEqual(demo,{**directed,'board':{**directed['board'],'style':'smart'}})
            for aspect in ('16:9','9:16'):
                p.evaluate('d=>studio.load(d)',{**demo,'aspect':aspect})
                self.assertEqual(p.evaluate('studio.qc()'),[],aspect)
            self.assertEqual(errors,[])
            b.close()

    def test_v40_storyboard(self):
        """Naskah luring, pergantian lokasi, identitas, audio, riwayat dan validasi."""
        import json
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b=pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                 args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p=b.new_page(viewport={'width':1350,'height':900})
            p.context.set_offline(True)
            p.set_default_timeout(120000)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)[:150]))
            p.set_content(self.path.read_text(encoding='utf8'))
            p.wait_for_function('window.isReady')
            p.evaluate('studio.size(360);window.original=JSON.stringify(studio.project())')
            result=p.evaluate(r"""async()=>{
              const {validate,poseAt,projectAt}=await import('gang/proyek.mjs');
              const {actingAt}=await import('gang/lakon.mjs');
              const pairs=studio.fromScript('Jalu: Halo!\nNara: Hai!\n\nRaka: Kopi?\nJalu: Iya!');
              const f=pairs.lines[2].start,local=projectAt(pairs,f);
              const jalu=local.objects.find(o=>o.name==='Jalu');
              const looking=()=>actingAt(local,pairs,jalu,f,poseAt).target;
              const changed=looking()===pairs.lines[2].role;
              jalu.acting.partner=null;
              const solo=looking()===null;
              const make=studio.fromScript,d=make(studio.exampleScript);
              const multi=make('Raka menguap.\n\nRaka bertanya, “Jam berapa?”\n“Jam tiga,” jawab Emak.\nBagas: Waduh!',{aspect:'9:16'});
              const old=studio.project(),silent=make('Jalu: Tujuh puluh ribu.');
              const invalid=['', 'Raka (marahh): Hei!', '# Awal | Mars\nRaka: Hei!',
                'Jalu:','* Jalu | sapa | -1','Jalu menguap.\n# Kosong',
                Array(12).fill('* A | sapa | 30').join('\n')];
              const rejected=invalid.every(str=>{try{make(str);return false}catch{return true}});
              const wrong=[s=>s[0].f=1,s=>s[1].f=0,s=>s[0].hidden=['x'],s=>s[2].set='Museum'];
              return [changed,solo,rejected,wrong.every(fn=>{
                const copy=structuredClone(d);fn(copy.board.scenes);
                try{validate(copy);return false}catch{return true}
              }),JSON.stringify(d)===JSON.stringify(make(studio.exampleScript)),
              multi.aspect==='9:16',multi.board.scenes.length===2,multi.lines[2].emotion==='kaget',
              multi.objects.filter(o=>o.actor).length===3,multi.lines[0].text==='Jam berapa?',
              silent.lines[0].audio==='',d.lines.every((l,i)=>l.audio===old.lines[i].audio&&l.id===old.lines[i].id),
              d.objects[0].actor.seed===old.objects[0].actor.seed];
            }""")
            self.assertTrue(all(result),result)
            p.click('#story-studio')
            p.wait_for_selector('#ep-apply:enabled')
            p.fill('#ep-text','Raka: Halo!\nSalah format')
            self.assertTrue(p.is_disabled('#ep-apply'))
            p.click('#ep-build')
            self.assertIn('Baris 2',p.inner_text('#ep-status'))
            p.click('#ep-cancel')
            self.assertTrue(p.evaluate('original===JSON.stringify(studio.project())'))
            p.click('#story-studio')
            p.wait_for_selector('#ep-apply:enabled')
            self.assertEqual(p.locator('[data-scene]').count(),3)
            p.click('[data-scene="43"]')
            p.click('#ep-apply')
            p.wait_for_function('studio.project().board?.scenes.length===3')
            demo=json.loads((STUDIO.parent/'examples/studio/Kopi-Tanpa-Diminum.json').read_text())
            self.assertEqual(p.evaluate('studio.project()'),demo)
            self.assertEqual(p.evaluate('studio.qc()'),[])
            self.assertTrue(p.evaluate("""()=>{
              const first=studio.frame(43);
              studio.frame(213);studio.frame(42);
              return studio.frame(43)===first&&studio.scene(42).set==='Kamar Kos'&&
                studio.scene(43).set==='Kedai Sore'&&studio.scene(213).hidden.includes('nara')&&
                !studio.acting('nara',42)&&!!studio.acting('nara',43);
            }"""))
            p.click('#undo')
            p.wait_for_function('!studio.project().board')
            self.assertTrue(p.evaluate('original===JSON.stringify(studio.project())'))
            p.click('#redo')
            p.wait_for_function('!!studio.project().board')
            p.select_option('#scene-picker','213')
            p.click('[data-tab=mix]')
            p.select_option('#set','Lapangan')
            self.assertEqual(p.evaluate('[studio.scene(43).set,studio.scene(213).set]'),['Kedai Sore','Lapangan'])
            self.assertEqual(errors,[])
            b.close()

    def test_v39_akting(self):
        """Arah tatapan, jeda pendengar, tangan bebas, kamera dan draf dua pemeran."""
        import json
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b=pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                 args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p=b.new_page(viewport={'width':1440,'height':950})
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)[:160]))
            p.set_default_timeout(90000)
            p.context.set_offline(True)
            p.set_content(self.path.read_text(encoding='utf8'))
            p.wait_for_function('window.isReady')
            p.evaluate('studio.size(360);window.beforeAct=studio.frame(0)')
            p.click('#acting-studio')
            p.click('#act-pair')
            p.click('#act-add')
            p.select_option('#act-gesture','geleng')
            p.click('#act-cancel')
            self.assertTrue(p.evaluate("!studio.acting('jalu',0)&&beforeAct===studio.frame(0)"))
            p.click('#acting-studio')
            p.click('#act-pair')
            p.click('#act-add')
            p.select_option('#act-target','kopi')
            p.select_option('#act-gesture','kedip')
            p.click('#act-apply')
            p.wait_for_function("!!studio.acting('jalu',0)")
            self.assertEqual(p.evaluate("studio.acting('jalu',12).face.blink"),1)
            self.assertEqual(p.evaluate("studio.acting('nara',0).target"),'jalu')
            p.click('#undo')
            p.wait_for_function("!studio.acting('jalu',0)")
            self.assertTrue(p.evaluate("beforeAct===studio.frame(0)"))
            p.click('#redo')
            p.wait_for_function("studio.acting('jalu',0)?.target==='kopi'")
            demo=json.loads((STUDIO.parent/'examples/studio/Harga-Bikin-Melek.json').read_text())
            p.evaluate('d=>studio.load(d)',demo)
            result=p.evaluate("""async()=>{
              const {validate}=await import('gang/proyek.mjs');
              const {forgetTarget}=await import('gang/lakon.mjs');
              const d=studio.project(),j=f=>studio.acting('jalu',f),n=f=>studio.acting('nara',f);
              const invalid=[a=>a.partner='jalu',a=>a.partner='meja',a=>a.delay=-1,
                a=>a.intensity=Infinity,a=>a.hand='X',a=>a.beats[0].target='missing',
                a=>a.beats[1].start=13,a=>a.beats[0].end=181,a=>a.beats[0].gesture='constructor'];
              const rejected=invalid.every(fn=>{
                const y=structuredClone(d);fn(y.objects[0].acting);
                try{validate(y);return false}catch{return true}
              });
              const at=studio.frame(121);
              studio.frame(5);studio.frame(164);
              const checks=[rejected,at===studio.frame(121),j(39).yaw>0,n(39).yaw<0,
                j(7).face.lookY>0,j(121).face.blink===0,n(29).response===0,n(35).response>0,
                d.lines.every(l=>studio.lips(l.id).every(([shape],i)=>{
                  const f=l.start+i,listener=l.role==='jalu'?n(f):j(f);
                  return studio.acting(l.role,f).face.shape===shape&&listener.face.gap===0;
                })),studio.qc().length===0];
              for(const o of d.objects)forgetTarget(o,'kopi');
              d.objects.find(o=>o.id==='kopi').hold={actor:'jalu',side:'R'};
              await studio.load(d);
              checks.push(!j(65).arms.R&&j(65).arms.L.forward<0);
              return checks;
            }""")
            self.assertEqual(result,[True]*11)
            self.assertEqual(errors,[])
            b.close()

    def test_v38_sinema(self):
        """Draf, riwayat, pemutaran acak, pemulihan cahaya dan validasi VFX."""
        import json
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b=pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                 args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p=b.new_page(viewport={'width':1440,'height':950})
            p.context.set_offline(True)
            p.set_default_timeout(90000)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)[:160]))
            p.set_content(self.path.read_text(encoding='utf8'))
            p.wait_for_function('window.isReady')
            p.evaluate('studio.size(360);window.beforeFX=studio.frame(0)')
            p.click('#vfx-studio')
            p.click('#fx-add-portal')
            p.click('#fx-cancel')
            self.assertTrue(p.evaluate('!studio.project().cinema && beforeFX===studio.frame(0)'))
            p.click('#vfx-studio')
            p.click('#fx-add-rain')
            p.click('#fx-next')
            p.select_option('#fx-mood','malam')
            p.click('#fx-set')
            p.fill('#fx-scale','9')
            p.press('#fx-scale','Tab')
            self.assertIn('rentang',p.inner_text('#fx-status'))
            p.click('#fx-apply')
            p.wait_for_function('!!studio.project().cinema')
            c=p.evaluate('studio.project().cinema')
            self.assertEqual(c['lights'][1],dict(at=1,mood='malam'))
            self.assertEqual(c['cues'][0]['scale'],1)
            p.click('#undo')
            p.wait_for_function('!studio.project().cinema')
            self.assertTrue(p.evaluate('beforeFX===studio.frame(0)'))
            p.click('#redo')
            p.wait_for_function('!!studio.project().cinema')
            self.assertEqual(c,p.evaluate('studio.project().cinema'))
            p.click('#vfx-studio')
            p.click('#fx-off')
            p.wait_for_function('!studio.project().cinema')
            self.assertTrue(p.evaluate('beforeFX===studio.frame(0)'))
            demo=json.loads((STUDIO.parent/'examples/studio/Gerbang-Hujan.json').read_text())
            p.evaluate('d=>studio.load(d)',demo)
            result=p.evaluate("""async()=>{
              const {validate}=await import('gang/proyek.mjs');
              const d=studio.project();
              const bad=[c=>c.lights[0].at=1,c=>c.lights[1].at=0,c=>c.shake=2,
                c=>c.cues[1].end=85,c=>c.cues[0].start=-1,c=>c.cues[0].point[1]=NaN,
                c=>c.cues[1].kind='toString',c=>c.cues[1].seed=-1,c=>c.cues[0].scale=0];
              const rejected=bad.every(change=>{
                const copy=structuredClone(d);change(copy.cinema);
                try{validate(copy);return false}catch{return true}
              });
              const one=studio.frame(38),two=studio.frame(53);
              studio.frame(16);studio.frame(83);
              return [rejected,one!==two,one===studio.frame(38),two===studio.frame(53),studio.qc()];
            }""")
            self.assertEqual(result,[True,True,True,True,[]])
            cup=json.loads((STUDIO.parent/'examples/studio/Kopi-Terbang.json').read_text())
            p.evaluate('d=>studio.load(d)',cup)
            p.click('#vfx-studio')
            p.click('#fx-hit')
            p.click('#fx-apply')
            p.wait_for_function('!!studio.project().cinema')
            hit=p.evaluate('studio.project().cinema.cues[0]')
            self.assertEqual((hit['kind'],hit['start']),('burst',31))
            self.assertEqual(errors,[])
            b.close()

    def test_v37_meja(self):
        """Cangkir tidak boleh menembus permukaan tipis pada kecepatan tinggi."""
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b=pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                 args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p=b.new_page()
            p.context.set_offline(True)
            p.set_default_timeout(90000)
            p.set_content(self.path.read_text(encoding='utf8'))
            p.wait_for_function('window.isReady')
            result=p.evaluate("""async()=>{
              const {validate}=await import('gang/proyek.mjs');
              const d=studio.project(),[a,n,table,cup,jug]=d.objects;
              const physics={start:1,gravity:9.81,velocity:[0,0,-30],bounce:0};
              cup.physics=physics;
              cup.keys[0].z=2;
              d.objects=[table,cup];d.frames=24;d.lines=[];d.shots=d.shots.slice(0,1);
              studio.size(360);
              await studio.load(d);
              const frames=Array.from({length:24},(_,i)=>studio.physics(i));
              const safe=frames.every(({bodies,failures})=>!failures.length&&
                bodies[1].bottom>=bodies[0].top-.0001);
              const last=frames.at(-1).bodies;
              const landed=Math.abs(last[1].bottom-last[0].top)<.0001;
              d.objects.push(a,jug);
              cup.hold={actor:a.id,side:'R',start:0};
              jug.hold={actor:a.id,side:'R',start:2};
              validate(d);
              let denied=0;
              for(const fn of [d=>d.objects[3].hold.start=1,d=>d.objects[1].physics.start=24,
                 d=>d.objects[1].physics.velocity=[0,0],d=>d.objects[1].physics.gravity=0]){
                const bad=structuredClone(d);fn(bad);
                try{validate(bad)}catch{denied++}
              }
              return {safe,landed,denied};
            }""")
            self.assertEqual(result,dict(safe=True,landed=True,denied=4))
            b.close()

    def test_v37_fisika(self):
        """Pelepasan dari telapak, pantulan, ragdoll dan draf koreksi."""
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                   args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p = b.new_page(viewport={'width':1366,'height':900})
            p.set_default_timeout(90000)
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)[:180]))
            p.context.set_offline(True)
            p.set_content(self.path.read_text(encoding='utf8'))
            p.wait_for_function('window.isReady')
            p.evaluate('studio.size(360)')
            original = p.evaluate('studio.project()')
            scene = {**original, 'frames':72, 'lines':[], 'set':'Kosong',
                     'shots':original['shots'][:1]}
            actor, _, table, cup, jug = original['objects']
            actor['keys'][0].update(x=-1.29,y=-.62,yaw=64)
            actor['physics'] = dict(start=39,gravity=9.81,velocity=[-.84,1.05],spin=4.7)
            cup['hold'] = dict(actor='jalu',side='R',start=3)
            cup['physics'] = dict(start=14,gravity=9.81,velocity=[1.48,0,2.18],bounce=.55)
            scene['objects'] = [actor,cup]
            p.evaluate('d=>studio.load(d)',scene)
            result=p.evaluate("""()=>{
              const state=f=>studio.physics(f);
              const cup=f=>state(f).bodies[1];
              const before=studio.frame(8),after=studio.frame(65);
              const events=state(0).events;
              return {
                hand:!cup(2).heldBy&&cup(3).heldBy==='jalu'&&!!cup(14).heldBy&&!cup(15).heldBy,
                launch:cup(16).bottom>cup(14).bottom,
                contact:events.some(e=>e.object==='kopi'&&e.target==='lantai'),
                rest:Math.abs(cup(71).bottom)<.002,
                fall:state(70).bodies[0].top<state(39).bodies[0].top-.3,
                floor:Array.from({length:72},(_,f)=>state(f).bodies.every(v=>v.bottom>-.012)).every(Boolean),
                seek:before!==after&&before===studio.frame(8)&&after===studio.frame(65)
              }
            }""")
            self.assertTrue(all(result.values()),result)
            p.click('#physics-studio')
            p.select_option('#phys-object','kopi')
            p.locator('[data-contact]').first.click()
            p.click('#phys-enabled')
            p.click('#phys-cancel')
            self.assertEqual(p.evaluate('studio.project()'),scene)
            p.click('#physics-studio')
            p.click('#phys-enabled')
            p.click('#phys-apply')
            self.assertFalse(p.evaluate('!!studio.project().objects[0].physics'))
            p.click('#undo')
            self.assertEqual(p.evaluate('studio.project()'),scene)
            # Koreksi hanya boleh menggeser properti bebas.
            del cup['hold'],cup['physics']
            cup['keys'][0].update(x=0,y=0,z=0)
            jug['keys'][0].update(x=0,y=0,z=0)
            jug['locked']=True
            scene['objects']=[cup,jug]
            p.evaluate('d=>studio.load(d)',scene)
            fix=p.evaluate('studio.corrected()')
            self.assertEqual([c['id'] for c in fix['changes']],['kopi'])
            self.assertEqual(fix['project']['objects'][1],jug)
            self.assertEqual(p.evaluate('studio.project()'),scene)
            p.evaluate('d=>studio.load(d)',fix['project'])
            self.assertFalse(p.evaluate('studio.physics(0).contacts.length'))
            # Lintasan cepat melewati meja, lalu melewati sisi meja setelah koreksi.
            del actor['physics']
            actor['keys'][0].update(x=-2.2,y=0,yaw=90)
            actor['keys'].append(dict(actor['keys'][0],x=2.2,f=60))
            scene['objects']=[actor,table]
            p.evaluate('d=>studio.load(d)',scene)
            route=p.evaluate("studio.rerouted('jalu')")
            self.assertGreater(route['turns'],0)
            p.evaluate('d=>studio.load(d)',route['project'])
            self.assertFalse(p.evaluate("Array.from({length:61},(_,i)=>studio.physics(i).contacts.length).some(Boolean)"))
            cup['keys'][0].update(x=-2,y=0,z=.72)
            cup['keys'].append(dict(cup['keys'][0],x=2,f=1))
            scene['objects']=[cup,table]
            p.evaluate('d=>studio.load(d)',scene)
            self.assertTrue(p.evaluate("studio.qc().some(m=>m.includes('melintasi'))"))
            self.assertEqual(errors,[])
            b.close()

    def test_v36_suara(self):
        """Mixer luring, waveform, solo, ducking, ekspor dan koreksi bibir."""
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                   args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p = b.new_page(viewport={'width':1440,'height':900})
            errors = []
            p.set_default_timeout(90000)
            p.on('pageerror', lambda e: errors.append(str(e)[:160]))
            p.context.set_offline(True)
            p.set_content(self.path.read_text(encoding='utf8'))
            p.wait_for_function('window.isReady')
            p.evaluate('studio.size(360)')
            original = p.evaluate('studio.project()')
            p.click('#audio-studio')
            p.wait_for_selector('.au-graph')
            self.assertEqual(p.locator('.au-graph svg').count(),4)
            p.click('[data-mix="0"] [data-mode="mute"]')
            p.click('#au-cancel')
            self.assertEqual(p.evaluate('studio.project()'),original)
            p.click('#audio-studio')
            p.click('#au-auto')
            p.click('[data-mix="1"] [data-mode="solo"]')
            p.select_option('[data-cue="0"] select','ramah')
            p.click('[data-cue="0"] [data-hint]')
            p.wait_for_function('document.querySelector("#au-info").textContent.includes("Solo aktif")')
            with p.expect_download() as dl:
                p.click('#au-wav')
            self.assertEqual(dl.value.path().stat().st_size,44+180*4000)
            p.click('#au-apply')
            p.wait_for_function("studio.project().mixer")
            self.assertTrue(p.evaluate("""()=>{
                const d=studio.project();
                const a=new Float32Array(Uint8Array.from(atob(studio.sound()),c=>c.charCodeAt(0)).buffer);
                return d.lines.every(l=>l.lipSync)&&d.lines[0].emotion==='penasaran'&&
                    a.slice(0,84*2000).every(x=>x===0)&&a.slice(84*2000).some(x=>x!==0)&&
                    studio.lips(d.lines[0].id).some(([k])=>k==='MBP');
            }"""))
            p.click('#undo')
            self.assertEqual(p.evaluate('studio.project()'),original)
            self.assertTrue(p.evaluate("""async()=>{
                const {prepare,encodeBytes}=await import('gang/media.mjs');
                const {wav,setMark,lips}=await import('gang/suara.mjs');
                const {validate}=await import('gang/proyek.mjs');
                const d=studio.project(),l=d.lines[0];
                const src=Float32Array.from({length:8000},(_,i)=>i%2?.25:-.25);
                const audio=encodeBytes(await wav(src).arrayBuffer());
                Object.assign(l,{start:4,end:8,marks:[{start:0,end:4,shape:'MBP'}],volume:1,lipSync:true,audio});
                setMark(l,1,'IE');
                if(lips(l,src).map(m=>m[0]).join()!=='MBP,IE,MBP,MBP')return false;
                if(lips(l,new Float32Array(8000)).some(m=>m[0]!=='REST'))return false;
                d.volume=1;d.lines=[l];d.frames=24;d.shots=[d.shots[0]];
                d.effects=[{name:'klik',audio,volume:.5,start:12}];
                d.mixer={duck:.8,voices:[{role:l.role,volume:.5}]};
                d.music={name:'latar',start:0,volume:1,
                    audio:encodeBytes(await wav(Float32Array.from({length:48000},(_,i)=>i%2?.25:-.25)).arrayBuffer())};
                validate(d);
                const a=await prepare(d),at=f=>Math.abs(a.mix[f*2000]);
                if(Math.abs(at(5)-.175)>.001||at(12)<=.25||Math.abs(at(22)-.25)>.001)return false;
                d.mixer.voices[0].mute=true;d.effects[0].mute=true;
                const muted=await prepare(d);
                if(Math.abs(muted.mix[10001]-.25)>.001||
                    JSON.stringify(a.lines[0].mouth)!==JSON.stringify(muted.lines[0].mouth))return false;
                for(const fail of [d=>d.mixer.duck=2,d=>d.effects[0].start=24,d=>d.mixer.voices[0].role='missing',
                    d=>d.mixer.voices[0].solo=2,d=>d.lines[0].lipSync='yes']){
                    const bad=structuredClone(d);fail(bad);
                    try{validate(bad);return false}catch{}
                }
                return true;
            }"""))
            self.assertEqual(errors,[])
            b.close()

    def test_v35_kamera(self):
        """Pratinjau terpisah, riwayat, batas dialog dan kamera lintas rasio."""
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                   args=['--enable-webgl', '--enable-unsafe-swiftshader'])
            p = b.new_page(viewport={'width': 1440, 'height': 900})
            p.set_default_timeout(60000)
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)[:180]))
            p.context.set_offline(True)
            p.set_content(self.path.read_text(encoding='utf8'), timeout=90000)
            p.wait_for_function('window.isReady===true')
            p.evaluate('studio.size(360)')
            original = p.evaluate('studio.project()')
            draft = p.evaluate('studio.planDialogue()')
            self.assertEqual([s['f'] for s in draft], [0, 21, 81, 110, 131, 168])
            self.assertEqual([s['director']['kind'] for s in draft],
                             ['pair','over-b','over-a','reaction-a','reaction-b','pair'])
            p.click('[data-tab="camera"]')
            p.click('#plan-camera')
            self.assertEqual(p.locator('[data-shot-preview]').count(), 6)
            self.assertTrue(p.evaluate("document.querySelector('#director-preview').toDataURL().length>5000"))
            p.select_option('#dir-style', 'faces')
            p.click('#shot-next')
            p.select_option('#dir-kind', 'pair')
            p.click('#cancel-director')
            self.assertEqual(p.evaluate('studio.project()'), original)
            p.click('#plan-camera')
            p.click('#apply-director')
            p.wait_for_function('studio.project().shots[0].director')
            edited = {**original, 'shots': draft}
            self.assertEqual(p.evaluate('studio.project()'), edited)
            p.click('#undo')
            self.assertEqual(p.evaluate('studio.project()'), original)
            p.click('#redo')
            self.assertEqual(p.evaluate('studio.project()'), edited)
            p.click('#detach')
            role = draft[0]['director']['roles'][0]
            p.select_option('#follow', role)
            p.fill('#arc','35')
            p.press('#arc','Enter')
            p.check('#smooth')
            self.assertTrue(p.evaluate('''role=>studio.project().shots.some(
                s=>s.follow===role&&s.arc===35&&s.smooth&&!s.director)''',role))
            self.assertTrue(p.evaluate("""async()=>{
                const {validate,cameraAt}=await import('gang/proyek.mjs');
                const {planDialogue}=await import('gang/sinematik.mjs');
                const d=studio.project(),s=d.shots.find(x=>x.follow);
                const end=d.shots[d.shots.indexOf(s)+1].f;
                if(cameraAt(d,s.f).x===cameraAt(d,end-1).x)return false;
                for(const change of [
                    d=>d.shots[0].director.roles.reverse().fill('missing'),
                    d=>d.shots[0].director.dolly=2,
                    d=>d.shots[1].arc=181,d=>d.shots[1].follow='missing'
                ]){
                    const bad=structuredClone(d);change(bad);
                    try{validate(bad);return false}catch{}
                }
                for(const change of [
                    d=>d.lines=[],d=>d.lines[1].start=d.lines[0].end-1,
                    d=>d.objects.find(o=>o.id===d.lines[0].role).visible=false
                ]){
                    const bad=structuredClone(d);change(bad);
                    try{planDialogue(bad);return false}catch{}
                }
                return true
            }"""))
            for ratio in ['16:9', '9:16', '1:1', '4:5']:
                p.evaluate('d=>studio.load(d)', {**edited, 'aspect': ratio})
                self.assertEqual(p.evaluate('studio.qc()'), [], ratio)
            self.assertTrue(p.evaluate('''()=>{
                const a=studio.frame(95);return a!==studio.frame(110)&&a===studio.frame(95)
            }'''))
            self.assertEqual(errors, [])
            b.close()

    def test_v31_fitur(self):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                   args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p = b.new_page(viewport={'width':1440,'height':900})
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)[:200]))
            p.on('request', lambda r: errors.append(r.url[:100]) if r.url.startswith('http') else None)
            p.context.set_offline(True)
            p.set_content(self.path.read_text(encoding='utf8'), timeout=90000)
            p.wait_for_function('window.isReady===true', timeout=60000)

            # 1. Kompatibilitas mundur v3.0 (tanpa aspect, easing, scale, locked)
            self.assertTrue(p.evaluate('''async()=>{
                const old=studio.project();
                delete old.aspect;
                for(const o of old.objects){
                    delete o.locked;
                    for(const k of o.keys){delete k.easing;delete k.scale;}
                }
                await studio.load(old);
                return studio.project().objects.length===5;
            }'''))

            # 2. Rasio aspek 9:16, 1:1, 4:5, 16:9
            p.select_option('#aspect-quick','9:16')
            self.assertEqual(p.evaluate('studio.project().aspect'),'9:16')
            self.assertEqual(p.evaluate('(()=>{const c=document.getElementById("stage");return [c.width,c.height]})()'),[768,1366])
            p.select_option('#aspect-quick','1:1')
            self.assertEqual(p.evaluate('(()=>{const c=document.getElementById("stage");return [c.width,c.height]})()'),[768,768])
            p.select_option('#aspect-quick','4:5')
            self.assertEqual(p.evaluate('(()=>{const c=document.getElementById("stage");return [c.width,c.height]})()'),[768,960])
            p.select_option('#aspect-quick','16:9')

            # 3. Mode kualitas kentang / sedang / tinggi
            p.select_option('#quality-quick','low')
            self.assertEqual(p.locator('#quality-chip').text_content(),'Kentang')
            p.select_option('#quality-quick','medium')
            p.select_option('#quality-quick','high')
            self.assertEqual(p.locator('#quality-chip').text_content(),'Tinggi')

            # 4. Gizmo tools + Grid toggle
            for tool in ('select','rotate','scale','move'):
                p.click(f'[data-tool="{tool}"]')
                self.assertEqual(p.get_attribute(f'[data-tool="{tool}"]','aria-pressed'),'true')
            p.click('#grid-toggle')
            self.assertEqual(p.get_attribute('#grid-toggle','aria-pressed'),'true')

            # 5. Keyframe & Easing + Skala pose + Copy/Paste pose
            p.evaluate('setAnimationTime(2)')
            p.click('#addkey')
            p.select_option('#easing','bounce')
            self.assertEqual(p.evaluate('studio.project().objects[0].keys[1].easing'),'bounce')
            p.fill('#kscale','1.25')
            p.dispatch_event('#kscale','change')
            self.assertEqual(p.evaluate('studio.project().objects[0].keys[1].scale'),1.25)
            p.click('#copypose')
            p.evaluate('setAnimationTime(4)')
            p.click('#pastepose')
            self.assertEqual(p.evaluate('studio.project().objects[0].keys[2].scale'),1.25)

            # 6. Panel aset kiri (klik spawn)
            p.click('[data-left="assets"]')
            p.click('[data-spawn-type="kerupuk"]')
            self.assertEqual(p.evaluate('studio.project().objects.length'),6)

            # 7. QC clickable jump-to-frame
            p.click('#line')
            p.click('#qc')
            self.assertGreaterEqual(p.locator('[data-jump]').count(),1)
            p.locator('[data-jump]').first.click()

            # 8. Autosave & recovery check on real origin (IndexedDB)
            from qc_v24 import serve
            p2_ctx = None
            with serve(self.path.parent) as base:
                p2 = b.new_page(viewport={'width':1440,'height':900})
                p2.goto(base+'/'+self.path.name)
                p2.wait_for_function('window.isReady===true', timeout=60000)
                p2.fill('#title', 'Autosave Uji')
                p2.dispatch_event('#title', 'change')
                saved_ts = p2.evaluate('studio.autosave()')
                self.assertIsNotNone(saved_ts)
                p2.reload()
                p2.wait_for_function('window.isReady===true', timeout=60000)
                p2.wait_for_selector('#recovery-bar:not([hidden])', timeout=10000)
                p2.click('#recover-yes')
                p2.wait_for_function('studio.project().title==="Autosave Uji"', timeout=10000)
                p2.close()

            self.assertEqual(errors,[])
            b.close()

    def test_v32_karakter(self):
        from playwright.sync_api import sync_playwright
        from qc_v24 import serve
        with serve(self.path.parent) as base, sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                   args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p = b.new_page(viewport={'width':1440,'height':900})
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)[:200]))
            p.goto(base+'/'+self.path.name)
            p.wait_for_function('window.isReady===true', timeout=60000)

            # 1. Perpustakaan memuat 7 preset bawaan termasuk Bagas, Raka, Dika, Emak, Kucing Oren
            names = p.evaluate('studio.library().map(c=>c.name)')
            for cast in ('Jalu','Nara','Bagas','Raka','Dika','Emak','Kucing Oren'):
                self.assertIn(cast, names)

            # 2. Spawn Kucing Oren & Bagas dari palet kiri
            p.click('[data-left="assets"]')
            kucing_idx = names.index('Kucing Oren')
            p.click(f'[data-spawn-lib="{kucing_idx}"] .char-pick')
            self.assertEqual(p.evaluate('studio.project().objects.at(-1).name'),'Kucing Oren')
            self.assertEqual(p.evaluate('studio.project().objects.at(-1).accessories'),['kucing'])

            # 3. Toggle aksesori cepat & ganti outfit alternatif di inspektor
            p.click('[data-quick-acc="headphone"]')
            self.assertIn('headphone', p.evaluate('studio.project().objects.at(-1).accessories'))
            p.click('[data-quick-outfit="1"]')
            self.assertEqual(p.evaluate('studio.project().objects.at(-1).actor.outfit.top'),'#facc15')

            # 4. Buka Character Creator, ubah & simpan ke Perpustakaan (IndexedDB)
            p.click('#open-creator')
            p.wait_for_selector('#creator-canvas', timeout=10000)
            p.click('[data-cc-tab="outfit"]')
            p.click('[data-cc-acc="peci"]')
            p.click('[data-cc-tab="meta"]')
            p.fill('#cc-name', 'Oren Sultan')
            p.dispatch_event('#cc-name', 'change')
            p.click('#cc-save-lib')
            p.wait_for_function('studio.library().some(c=>c.name==="Oren Sultan")', timeout=10000)
            p.click('#creator-close')

            # 5. Reload halaman & pastikan karakter kustom tetap tersimpan permanen
            p.reload()
            p.wait_for_function('window.isReady===true', timeout=60000)
            p.wait_for_function('studio.library().some(c=>c.name==="Oren Sultan")', timeout=10000)
            self.assertEqual(errors, [])
            b.close()

    def test_v33_animasi(self):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                   args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p = b.new_page(viewport={'width':1440,'height':900})
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)[:200]))
            p.context.set_offline(True)
            p.set_content(self.path.read_text(encoding='utf8'), timeout=90000)
            p.wait_for_function('window.isReady===true', timeout=60000)

            # 1. Buka tab Animasi & verifikasi 16 gerakan tersedia
            p.click('[data-left="anims"]')
            self.assertEqual(p.locator('[data-apply-anim]').count(), 16)

            # 2. Filter kategori Aksi & terapkan "tersandung" di frame 24
            p.click('[data-anim-cat="aksi"]')
            self.assertEqual(p.locator('[data-apply-anim]').count(), 4)
            p.evaluate('setAnimationTime(1)')
            p.click('[data-apply-anim="tersandung"]')
            self.assertEqual(p.evaluate('studio.project().objects[0].keys[1].action'), 'tersandung')
            self.assertEqual(p.evaluate('studio.project().objects[0].keys[1].blend'), 8)

            # 3. Ubah durasi transisi (blend) per keyframe & pastikan frame berbeda dari diam
            f_idle = p.evaluate('studio.frame(0)')
            f_trip = p.evaluate('studio.frame(30)')
            self.assertNotEqual(f_idle, f_trip)
            p.fill('#kblend', '12')
            p.dispatch_event('#kblend', 'change')
            self.assertEqual(p.evaluate('studio.project().objects[0].keys[1].blend'), 12)

            # 4. Toggle Smart Animation di tab Efek
            p.click('[data-tab="mix"]')
            p.uncheck('#smartAnim')
            self.assertFalse(p.evaluate('studio.project().smartAnim'))
            p.check('#smartAnim')
            self.assertTrue(p.evaluate('studio.project().smartAnim'))

            self.assertEqual(errors, [])
            b.close()

    def test_v34_material_dan_posisi(self):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                   args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p = b.new_page(viewport={'width':1440,'height':900})
            errors = []
            p.on('pageerror',lambda e:errors.append(str(e)[:200]))
            p.context.set_offline(True)
            p.set_content(self.path.read_text(encoding='utf8'),timeout=90000)
            p.wait_for_function('window.isReady',timeout=90000)
            p.evaluate('studio.setQuality("low")')

            # Periksa material hasil konstruksi, bukan sekadar nilai paint di JSON.
            result = p.evaluate("""async()=>{
              const T=await import('gang/lib/three/three.module.js');
              const {buildExtraProp,EXTRA_PROP_IDS,PAINT_DEFAULTS}=await import('gang/dunia.mjs');
              const {models}=await import('gang/model.mjs');
              const bad=[];
              for(const type of Object.keys(PAINT_DEFAULTS)){
                const build=EXTRA_PROP_IDS.includes(type)?buildExtraProp:models;
                for(const paint of [undefined,'#be135a']){
                  const obj=build(T,type,paint);
                  const colors=[];
                  obj.traverse(n=>{
                    if(n.isMesh)for(const m of [n.material].flat())colors.push('#'+m.color.getHexString());
                  });
                  if(!colors.includes(paint??PAINT_DEFAULTS[type]))bad.push(type);
                }
              }
              return bad;
            }""")
            self.assertEqual(result,[])
            p.click('[data-object="meja"]')
            self.assertEqual(p.locator('#paint').count(),0)
            p.evaluate("""async()=>{
              const {key,starter}=await import('gang/proyek.mjs');
              const project=starter(window.studioData,true);
              project.set='Gang Melati';
              project.frames=24;
              const chair=(id,x)=>({id,name:id,type:'kursi-plastik',visible:true,
                keys:[key(0,x,3.5,.12)]});
              project.objects=[chair('kursi',-.22),{...chair('tetap',.33),locked:true}];
              await studio.load(project);
            }""")
            self.assertEqual(p.input_value('#paint'),'#2563eb')
            p.click('#grid-snap')
            k=p.evaluate('studio.project().objects[0].keys[0]')
            self.assertEqual(k['x']*2,round(k['x']*2))
            self.assertEqual(p.evaluate('studio.project().objects[1].keys[0].x'),.33)
            self.assertEqual(p.evaluate('studio.qc()'),[])
            p.fill('#y','0')
            p.dispatch_event('#y','change')
            self.assertEqual(p.evaluate('studio.project().objects[0].keys[0].z'),0)
            p.click('#undo')
            self.assertEqual(p.evaluate('studio.project().objects[0].keys[0].z'),.12)
            self.assertEqual(errors,[])
            b.close()

    def test_v34_world_builder(self):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('QC_CHROMIUM'),
                                   args=['--enable-webgl','--enable-unsafe-swiftshader'])
            p = b.new_page(viewport={'width':1440,'height':900})
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)[:200]))
            p.context.set_offline(True)
            p.set_content(self.path.read_text(encoding='utf8'), timeout=90000)
            p.wait_for_function('window.isReady===true', timeout=60000)

            # 1. Terapkan Template Tata Dunia "Warung & Sandal"
            p.click('[data-left="assets"]')
            p.click('[data-world-tpl="warung-bagas"]')
            p.click('#tpl-cancel')
            self.assertEqual(p.evaluate('studio.project().set'), 'Kedai Sore')
            p.click('[data-world-tpl="warung-bagas"]')
            p.click('#tpl-replace')
            self.assertEqual(p.evaluate('studio.project().set'), 'Gang Melati')
            self.assertTrue(p.evaluate('studio.project().objects.some(o=>o.type==="sandal")'))
            self.assertTrue(p.evaluate('studio.project().objects.some(o=>o.type==="warung")'))

            # 2. Spawn properti ekstra "gerobak" dan ubah warna cat + taruh di lantai
            p.click('[data-spawn-type="gerobak"]')
            self.assertEqual(p.evaluate('studio.project().objects.at(-1).type'), 'gerobak')
            p.fill('#paint', '#e11d48')
            p.dispatch_event('#paint', 'change')
            self.assertEqual(p.evaluate('studio.project().objects.at(-1).paint'), '#e11d48')
            p.fill('#z', '0.5')
            p.dispatch_event('#z', 'change')
            p.click('#floor-snap')
            self.assertEqual(p.evaluate('studio.project().objects.at(-1).keys[0].z'), 0)

            p.fill('#y','3.5')
            p.dispatch_event('#y','change')
            p.click('#floor-snap')
            self.assertEqual(p.evaluate('studio.project().objects.at(-1).keys[0].z'), .12)

            # 3. Ganti lokasi ke Kamar Kos & pastikan render frame bersih
            p.click('[data-tab="mix"]')
            p.select_option('#set', 'Kamar Kos')
            self.assertEqual(p.evaluate('studio.project().set'), 'Kamar Kos')
            f = p.evaluate('studio.frame(0)')
            self.assertGreater(len(f), 5000)
            # Ulangi kasus angkot di depan Nara dan uji properti terkunci.
            p.evaluate('''async()=>{
              const {starter}=await import('gang/proyek.mjs');
              const orig=starter(window.studioData);
              orig.objects[2].locked=true;
              orig.objects[2].keys.push({...orig.objects[2].keys[0],f:60,x:.04});
              await studio.load(orig);
            }''')
            p.click('[data-left="assets"]')
            before=p.evaluate('studio.project()')
            p.click('[data-world-tpl="gang-sore"]')
            p.click('#tpl-merge')
            self.assertEqual(p.evaluate('studio.project().objects.slice(0,5)'),before['objects'])
            p.click('#undo')
            self.assertEqual(p.evaluate('studio.project()'),before)
            p.click('[data-world-tpl="gang-sore"]')
            p.click('#tpl-replace')
            self.assertEqual(p.evaluate('studio.project().objects[2]'),before['objects'][2])
            self.assertEqual(p.evaluate('studio.project().lines'),before['lines'])
            self.assertFalse(p.evaluate('studio.project().objects.some(o=>o.id==="termos")'))
            self.assertEqual(p.evaluate('studio.qc()'),[])
            self.assertGreater(len(p.evaluate('studio.frame(95)')),5000)

            self.assertEqual(errors, [])
            b.close()


if __name__ == '__main__':
    unittest.main()
