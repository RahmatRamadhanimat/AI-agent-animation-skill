"""Kontrak memori antar-episode dan contoh Kedai Sore."""
from copy import deepcopy
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

ROOT=Path(__file__).resolve().parents[1]
DEMO=ROOT/'examples/v25'
SRC=DEMO/'kedai'
sys.path.insert(0,str(ROOT/'tools'))
from seri import build
from ingatan import actor_brief,board,brief,initial,read,replay
from kontinuitas import apply
from alur import dialogue,validate


class Seri(unittest.TestCase):
    def setUp(self):
        self.base=read(SRC/'seri.json')
        self.state,self.eps=replay(SRC)
        self.draft=read(DEMO/'lanjutan.json')
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.tmp=Path(temp.name)

    def test_pemisahan_pengetahuan_dan_sumber(self):
        before,_=replay(SRC,1)
        self.assertNotIn('tarif',before['known']['jalu'])
        self.assertIn('tarif',before['known']['nara'])
        self.assertNotIn('menagih',actor_brief(before,'jalu'))
        self.assertIn('menagih',actor_brief(self.state,'jalu'))
        self.assertEqual(self.state['known']['jalu']['tarif']['origin'],'E02/struk/f250')
        self.assertNotIn('Setetes teh',brief(before))
        with self.assertRaisesRegex(ValueError,'E02/tebak/f4 rahasia · jalu belum tahu tarif'):
            apply(before,read(DEMO/'bocor.json'))

    def test_dialog_tidak_boleh_mendahului_peristiwa_pada_frame_yang_sama(self):
        before,_=replay(SRC,1)
        line=self.eps[1]['lines'][-1]
        line['start']=250
        with self.assertRaisesRegex(ValueError,'belum tahu'):
            apply(before,self.eps[1])
        line['start']=251
        self.assertEqual(apply(before,self.eps[1])['last'],2)

    def test_saksi_dan_penutur(self):
        self.draft['shots'][1]['events'][1]['source']='nara'
        with self.assertRaisesRegex(ValueError,'nara belum tahu rekat'):
            apply(self.state,self.draft)
        self.draft['shots'][1]['cast']=['jalu']
        with self.assertRaisesRegex(ValueError,'tidak hadir'):
            apply(self.state,self.draft)

    def test_keputusan_dan_motivasi(self):
        decision=self.draft['shots'][2]['events'][0]
        decision['trait']='boros'
        with self.assertRaisesRegex(ValueError,'di luar sifat'):
            apply(self.state,self.draft)
        decision['why']='Jalu ingin mentraktir Nara setelah ia menolongnya.'
        after=apply(self.state,self.draft)
        self.assertEqual(after['decisions']['jalu'][-1]['why'],decision['why'])
        self.assertNotIn('boros',after['cast']['jalu']['traits'])
        decision['needs']=['tidak-ada']
        with self.assertRaisesRegex(ValueError,'tidak terdaftar'):
            apply(self.state,self.draft)

    def test_tenggat_penutupan_dan_hubungan(self):
        after=apply(self.state,self.draft)
        self.assertIn('sekutu',self.state['state']['jalu-nara']['value'])
        self.assertIn('teman',after['state']['jalu-nara']['value'])
        self.assertTrue(all('closed' in x for x in after['threads'].values()))
        self.assertNotIn('lewat tenggat',brief(after))
        self.draft['shots'][2]['events'].pop()
        self.assertIn('lewat tenggat E03',brief(apply(self.state,self.draft)))
        self.draft['shots'][1]['events'][-1]['thread']='salah'
        with self.assertRaisesRegex(ValueError,'belum dibuka'):
            apply(self.state,self.draft)

    def test_riwayat_tidak_berubah_saat_gagal(self):
        original=deepcopy(self.state)
        self.draft['shots'][-1]['events'][-1]['old']='orang asing'
        with self.assertRaisesRegex(ValueError,'E02/dompet/f360'):
            apply(self.state,self.draft)
        self.assertEqual(self.state,original)

    def test_revisi_masa_lalu_membatalkan_asumsi(self):
        self.eps[0]['shots'][2]['events'][0]['new']='es jatuh ke lantai'
        revised=apply(initial(self.base),self.eps[0])
        with self.assertRaisesRegex(ValueError,'E01/portal/f98'):
            apply(revised,self.eps[1])

    def test_cabang_dan_urutan(self):
        ep=self.eps[1]
        ep['shots'][2]['cause']=['gelas']
        with self.assertRaisesRegex(ValueError,'terputus'):
            validate(ep,self.state['cast'])
        ep['shots'][3]['cause']=['struk','krek']
        validate(ep,self.state['cast'])
        ep['shots'][0]['cause']=['dompet']
        with self.assertRaisesRegex(ValueError,'masa depan'):
            validate(ep,self.state['cast'])

    def test_grup_dan_nomor_episode(self):
        for field,val in [('number',5),('series','versi-lain')]:
            with self.assertRaises(ValueError):
                apply(self.state,{**self.draft,field:val})
        with self.assertRaisesRegex(ValueError,'Episode hilang'):
            replay(SRC,3)
        with self.assertRaisesRegex(ValueError,'landasan'):
            apply(self.state,{**self.draft,'landasan':'salah ketik'})

    def test_ekspor_kartu_tidak_memuat_berkas_penulis(self):
        path=self.tmp/'kartu'
        build(SRC,path,1,actor='jalu')
        self.assertEqual(list(path.iterdir()),[path/'tokoh.md'])
        self.assertNotIn('menagih',(path/'tokoh.md').read_text(encoding='utf8'))
        with self.assertRaisesRegex(ValueError,'sudah ada'):
            build(SRC,path,1,actor='nara')

    def test_pemisahan_draf_dan_keluaran(self):
        path=self.tmp/'hasil'
        build(SRC,path,draft=DEMO/'lanjutan.json')
        self.assertEqual(read(path/'memori.json'),self.state)
        self.assertEqual(read(path/'draf/proyeksi.json')['last'],3)
        self.assertEqual(read(path/'e01/dialog.json'),read(ROOT/'examples/v23/dialog.json'))
        self.assertEqual(len(read(path/'draf/proyek.json')['shot']),5)
        self.assertIn('00:00:17,083',(path/'draf/dialog.srt').read_text())
        self.assertTrue((path/'e02/shot.csv').is_file())
        self.assertNotIn('Draf E03',(path/'lanjutan.md').read_text())
        self.assertIn('Satu Tetes Aja',(path/'papan.html').read_text())

    def test_keutuhan_ketika_draf_gagal(self):
        path=self.tmp/'hasil'
        with self.assertRaisesRegex(ValueError,'belum tahu'):
            build(SRC,path,1,draft=DEMO/'bocor.json')
        self.assertFalse(path.exists())
        with self.assertRaisesRegex(ValueError,'luar episode'):
            build(SRC,path,1,draft=SRC/'episode/002.json')

    def test_konten_teks_dan_kunci_ganda(self):
        self.draft['title']='</script><b>judul</b>'
        html=board(self.base,self.eps,self.draft)
        self.assertNotIn('</script><b>judul',html)
        path=self.tmp/'berkas.json'
        path.write_text('{"a":1,"a":2}')
        with self.assertRaisesRegex(ValueError,'ganda'):
            read(path)

    def test_dua_belas_episode_dan_ulangan(self):
        folder=self.tmp/'serial'
        shutil.copytree(SRC,folder)
        for i in range(3,13):
            ep=deepcopy(self.draft)
            ep['number']=i
            if i>3:
                ep['shots'][0]['events']=[]
                for s in ep['shots'][1:]:
                    s['events']=[]
            (folder/'episode'/f'{i:03}.json').write_text(json.dumps(ep))
        state,eps=replay(folder)
        self.assertEqual(state['last'],12)
        self.assertEqual(state,replay(folder)[0])
        self.assertNotIn('rekat',replay(folder,2)[0]['known']['jalu'])
        (folder/'episode/012.json').write_text('belum selesai')
        self.assertEqual(replay(folder,11)[0]['last'],11)
        with self.assertRaisesRegex(ValueError,'012.json'):
            replay(folder)

    def test_batas_eksklusif_dan_dialog(self):
        with self.assertRaisesRegex(ValueError,'tumpang tindih'):
            self.draft['shots'][0]['end']+=1
            apply(self.state,self.draft)
        self.draft['shots'][0]['end']-=1
        self.draft['shots'][0]['events'][0]['at']=self.draft['shots'][0]['end']
        with self.assertRaisesRegex(ValueError,'di luar shot'):
            apply(self.state,self.draft)
        self.assertNotIn('needs',dialogue(self.draft)['lines'][2])
