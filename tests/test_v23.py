import importlib.util
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
import wave

ROOT=Path(__file__).resolve().parents[1]
HAS_NUMPY=importlib.util.find_spec('numpy') is not None
if HAS_NUMPY:
    import numpy as np
    sys.path.insert(0,str(ROOT/'tools'))
    from demo_v23 import build
    from dentum import effects, mix


@unittest.skipUnless(HAS_NUMPY,'Perlu NumPy')
class Efek(unittest.TestCase):
    def setUp(self):
        self.sim={'fps':24,'frames':48,'portalStart':.5,'events':[{'speed':5,'at':1.99}]}

    def test_ekor_terpotong_dan_seed_tetap(self):
        x=effects(self.sim)
        self.assertEqual(len(x),48000)
        self.assertTrue(np.all(x[:12000]==0))
        self.assertGreater(np.max(np.abs(x[-240:])),.1)
        np.testing.assert_array_equal(x,effects(self.sim))
        self.assertFalse(np.array_equal(x,effects(self.sim,seed=44)))

    def test_benturan_tidak_valid(self):
        for events in ([],[{'speed':2,'at':2}],[{'speed':-1,'at':1}]):
            with self.assertRaises(ValueError):
                effects({**self.sim,'events':events})

    @unittest.skipUnless(shutil.which('node'),'Perlu Node.js')
    def test_demo_dibangun_dari_sumber(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest=Path(tmp)/'uji'
            self.assertEqual(build(dest),dest/'index.html')
            with self.assertRaises(FileExistsError):
                build(dest)
            for file in ['dunia.mjs','bentur.mjs','efek.mjs','lib/three/three.module.js','adegan.mjs']:
                self.assertTrue((dest/file).is_file(),file)
            sim=json.loads((dest/'gerak-es.json').read_text(encoding='utf8'))
            self.assertEqual([e['frame'] for e in sim['events']],[98,110,115,117])
            self.assertEqual(len(sim['samples']),204)
            path=dest/'audio_master.wav'
            with wave.open(str(path)) as w:
                self.assertEqual((w.getframerate(),w.getnframes(),w.getnchannels()),(24000,204000,1))
                track=np.frombuffer(w.readframes(204000),'<i2').astype(float)/32768
            self.assertLessEqual(max(abs(track)),.951)
            for start,end in ((6,63),(98,105),(144,191)):
                self.assertGreater(max(abs(track[start*1000:end*1000])),.06)
            original=path.read_bytes()
            with self.assertRaisesRegex(ValueError,'Durasi'):
                mix(path,self.sim)
            self.assertEqual(path.read_bytes(),original)
