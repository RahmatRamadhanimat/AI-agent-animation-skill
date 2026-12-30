"""Uji lokal tanpa layanan suara. Pasang NumPy untuk pemeriksaan WAV dan timeline."""
import copy
import importlib.util
import json
from pathlib import Path
import sys
import tempfile
import unittest
import wave

ROOT=Path(__file__).resolve().parents[1]
DEMO=ROOT/'examples/v22'
for sub in ('voice-dna','indonesian-voice-director','auto-lipsync'):
    sys.path.insert(0,str(ROOT/'skills'/sub/'scripts'))
from identitas import fingerprint, load, verify
from arahan import direct, spoken
HAS_NUMPY=bool(importlib.util.find_spec('numpy'))
if HAS_NUMPY:
    import numpy as np
    from sinkron import inputs, assemble, registry, lips, shape_sequence
    from banding import compare


class Temp(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base=Path(temp.name)
        self.script=load(DEMO/'dialog.json')
        self.voices=load(DEMO/'pemeran.json')
        self.profiles=fingerprint(DEMO/'pemeran.json')

    def save(self,name,data):
        path=self.base/name
        path.write_text(json.dumps(data),encoding='utf8')
        return path


class Voice(Temp):
    def test_voice_lock(self):
        verify(self.profiles,load(DEMO/'suara.lock.json'))
        self.voices['nara']['settings']['seed']+=1
        with self.assertRaisesRegex(ValueError,'nara.settings'):
            verify(fingerprint(self.save('cast.json',self.voices)),self.profiles)

    def test_local_reference(self):
        p=self.base/'ref.wav'
        p.write_bytes(b'data')
        (self.base/'acuan.txt').write_text('teks privat')
        self.voices['nara']['reference']={'audio':'ref.wav','transcript':'acuan.txt'}
        cast=self.save('cast.json',self.voices)
        before=fingerprint(cast)
        self.assertNotIn('privat',json.dumps(before))
        self.assertNotIn('ref.wav',json.dumps(before))
        p.write_bytes(b'data2')
        with self.assertRaisesRegex(ValueError,'reference.audio'):
            verify(fingerprint(cast),before)
        self.voices['nara']['reference']['audio']='../outside'
        with self.assertRaises(ValueError):
            fingerprint(self.save('bad.json',self.voices))

    def test_duplicate_json(self):
        path=self.base/'data.json'
        path.write_text('{"nara":1,"nara":2}')
        with self.assertRaisesRegex(ValueError,'ganda'):
            load(path)

    def test_normalization(self):
        self.assertEqual(spoken('HP ini Rp70.000, diskon 10%!',{'HP':'hape'}),
                         'hape ini tujuh puluh ribu rupiah, diskon sepuluh persen!')
        self.assertEqual(spoken('AHP dan HP.',{'HP':'hape'}),'AHP dan hape.')
        self.assertEqual(spoken('Rp1.115.000',{}),'satu juta seratus lima belas ribu rupiah')
        with self.assertRaises(ValueError):
            spoken('Jam 03.15',{})
        self.script['lines'][1].update(text='Rp70.000',spoken='Tujuh puluh ribu.')
        line=direct(self.script,self.profiles)['lines'][1]
        self.assertEqual(line['text'],'Rp70.000')
        self.assertEqual(line['spoken'],'Tujuh puluh ribu.')

    def test_cache_and_scene(self):
        def keys():
            return [c['cacheKey'] for c in direct(self.script,self.profiles)['lines']]
        old=keys()
        self.script['lines'][0]['start']+=1
        self.assertEqual(keys(),old)
        self.script['lines'][1]['emotion']='kaget'
        self.assertEqual([a!=b for a,b in zip(old,keys())],[False,True,False,False])
        self.script['lines'][1]['start']=33
        with self.assertRaisesRegex(ValueError,'bertabrakan'):
            keys()

    def test_invalid_cue(self):
        for key,value in [('role','lain'),('id','../x'),('emotion','acak'),('direction','')]:
            data=copy.deepcopy(self.script)
            data['lines'][0][key]=value
            with self.assertRaises(ValueError):
                direct(data,self.profiles)


@unittest.skipUnless(HAS_NUMPY,'Memerlukan NumPy')
class Sync(Temp):
    def setUp(self):
        super().setUp()
        self.plan=direct(self.script,self.profiles)
        self.items=inputs(self.plan,DEMO/'clips')
        self.manifest=load(DEMO/'takes.json')

    def test_demo(self):
        self.assertEqual(registry(self.items),self.manifest)
        out=self.base/'hasil'
        cues=assemble(self.plan,self.items,self.manifest,out)
        self.assertEqual(len(cues),4)
        for t in cues:
            self.assertEqual(len(t['mouth']),t['end']-t['start'])
            self.assertEqual(t['mouth'][0],['REST',0])
            self.assertTrue(any(g>0 for _,g in t['mouth']))
        with wave.open(str(out/'audio_master.wav')) as f:
            self.assertEqual(f.getnframes(),180000)
            self.assertEqual(f.getframerate(),24000)
            data=np.frombuffer(f.readframes(f.getnframes()),'<i2')
        self.assertFalse(data[:24000].any())
        self.assertFalse(data[78000:84000].any())
        self.assertLess(np.max(np.abs(data)),32767)
        self.assertIn('00:00:04,833 --> 00:00:05,458',(out/'dialog.srt').read_text())
        with self.assertRaisesRegex(ValueError,'sudah ada'):
            assemble(self.plan,self.items,self.manifest,out)

    def test_automatic_mode_keeps_dialog_audio(self):
        sys.path.insert(0,str(ROOT/'tools'))
        from demo_v22 import build
        selected=self.base/'dialog'
        automatic=self.base/'auto'
        build(selected)
        build(automatic,automatic=True)
        for name in ('dialog.srt','audio_master.wav'):
            self.assertEqual((selected/name).read_bytes(),(automatic/name).read_bytes())
        self.assertNotEqual(load(selected/'lipsync.json'),load(automatic/'lipsync.json'))
        for name in ('jalu.json','nara.json','wajah.mjs','profil.mjs','gerak.mjs','kamera.mjs',
                     'adegan.mjs','index.html','lib/three/three.module.js','lib/three/LICENSE'):
            self.assertTrue((automatic/name).is_file(),name)
        with self.assertRaises(FileExistsError):
            build(automatic)

    def test_invalid_take(self):
        self.manifest['03-jalu']['wav']='berbeda'
        with self.assertRaisesRegex(ValueError,'03-jalu'):
            assemble(self.plan,self.items,self.manifest,self.base/'hasil')
        self.assertFalse((self.base/'hasil').exists())

    def test_too_long(self):
        self.plan['lines'][0]['end']=25
        with self.assertRaisesRegex(ValueError,'melebihi'):
            assemble(self.plan,self.items,self.manifest,self.base/'hasil')

    def test_auto_and_manual(self):
        self.assertEqual([v for v,_ in shape_sequence('mapu fi')],['MBP','A','MBP','OU','FV','IE'])
        x=np.sin(2*np.pi*200*np.arange(24000)/24000)*.2
        x[9000:15000]=0
        curves=lips(x,24,0,24,'aku')
        self.assertTrue(any(k=='A' and g>0 for k,g in curves))
        self.assertEqual(curves[11],['REST',0])
        marked=lips(x,24,0,24,'aku',[{'start':1,'end':6,'shape':'MBP'}])
        self.assertEqual(marked[4],['MBP',0])
        with self.assertRaisesRegex(ValueError,'Marker'):
            lips(x,24,0,24,'aku',[{'start':1,'end':25,'shape':'A'}])
        with self.assertRaisesRegex(ValueError,'aktif'):
            lips(np.zeros(24000),24,0,24,'aku')

    def test_pitch_review(self):
        paths=[]
        for freq in (140,280):
            path=self.base/(str(freq)+'.wav')
            sig=8000*np.sin(2*np.pi*freq*np.arange(12000)/24000)
            with wave.open(str(path),'wb') as w:
                w.setparams((1,2,24000,0,'NONE','not compressed'))
                w.writeframes(sig.astype('<i2').tobytes())
            paths.append(path)
        report=compare(*paths)
        self.assertAlmostEqual(report['semitones'],12,delta=.35)
        self.assertTrue(report['review'])
        self.assertFalse(compare(paths[0],paths[0])['review'])


if __name__=='__main__':
    unittest.main()
