"""Efek Foley sintetis. Tidak memuat klip atau layanan suara."""
from array import array
import json
import math
from pathlib import Path
import random
import subprocess
import sys
import wave


def make(dest: Path):
    query="""import {action,pick,impact,release,fps,frames} from './aksi.mjs';
import {readFileSync} from 'node:fs';
const {events,contacts}=action(JSON.parse(readFileSync('jalu.json')).scale);
console.log(JSON.stringify({events,contacts,pick,impact,release,fps,frames}));"""
    cues=json.loads(subprocess.check_output(['node','--input-type=module','-e',query],cwd=dest))
    rate=24000
    rng=random.Random(28)
    data=[0.]*(rate*cues['frames']//cues['fps'])

    def fx(frame,length,hz,end,vol,noise=0,swell=False):
        start=round(frame*rate/cues['fps'])
        phase=air=0.
        for i in range(min(round(length*rate),len(data)-start)):
            u=i/(length*rate)
            phase+=math.tau*(hz+(end-hz)*u)/rate
            air=.75*air+.25*rng.uniform(-1,1)
            env=math.sin(math.pi*u)**2 if swell else min(1,i/55)*(1-u)**4
            data[start+i]+=vol*env*((1-noise)*math.sin(phase)+2.5*noise*air)

    fx(cues['pick'],.14,535,821,.29,.1)
    fx(21,.35,201,65,.21,.56)
    for f in (33,37,40,44,48,75,78,82,86,90,93):
        fx(f,.14,159,61,.17,.64)
    fx(53,.41,226,681,.22,.04,True)
    fx(70,.24,143,43,.47,.29)
    fx(cues['release']-4,.26,465,78,.32,.9,True)
    for e in cues['events']:
        if e['id']=='papan':
            fx(e['frame'],.32,721,176,.44,.16)
            fx(e['frame'],.29,165,72,.34,.6)
        else:
            fx(e['frame'],.19,196,63,min(e['speed']*.066,.36),.24)
    fx(cues['impact'],.14,226,81,.65,.55)
    fx(cues['impact'],.54,106,39,.54,.03)
    fx(cues['impact']+3,.41,650,94,.21,.3,True)
    for f in sorted({e['frame'] for e in cues['contacts'] if e['speed']>1.2}):
        fx(f,.24,105,43,.36,.47)
    for f in (150,156,162):
        fx(f,.39,1274,1122,.13,.02)
    fx(175,.13,426,706,.18,.02)
    scale=28200/max(abs(x) for x in data)
    samples=array('h',(round(v*scale) for v in data))
    if sys.byteorder!='little':
        samples.byteswap()
    with wave.open(str(dest/'efek.wav'),'wb') as w:
        w.setparams((1,2,rate,len(samples),'NONE','NONE'))
        w.writeframes(samples.tobytes())
    (dest/'kontak.json').write_text(json.dumps(cues,indent=2),encoding='utf8')
