"""Efek Foley sintetis. Tidak memuat klip atau layanan suara."""
from array import array
import math
from pathlib import Path
import random
import sys
import wave


def make(dest: Path):
    cues=dict(fps=24,frames=264)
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

    # Alarm, geser laci dan pegas tempat tidur.
    for f in (6,10,14,18):
        fx(f,.128,990,998,.21,.025)
    fx(21,.45,114,244,.24,.61,True)
    fx(39,.16,122,73,.28,.71)
    for f in range(51,119,4):
        fx(f,.105,175,63,.23,.61)
    fx(84,.52,311,480,.125,.31,True)
    fx(100,.18,185,63,.25,.61)
    for f in (129,138,147,156,166):
        fx(f,.14,148,54,.37,.44)
    # Mesin kecil, rem dan dua sentakan pendek saat melihat papan.
    for f in (168,171,174):
        fx(f,.23,74,137,.21,.47)
    phase=0.
    for i in range(7*rate,10*rate):
        u=(i/rate-7)/3
        phase+=math.tau*(46+61*math.sin(math.pi*u))/rate
        data[i]+=.14*(math.sin(phase)+.37*math.sin(phase*2)+rng.uniform(-.32,.32))*math.sin(math.pi*u)**.5
    fx(221,.54,780,355,.113,.43,True)
    fx(235,.22,104,56,.33,.31)
    fx(248,.34,370,68,.23,.14)
    fx(250,.28,176,48,.22,.1)
    scale=28200/max(abs(x) for x in data)
    samples=array('h',(round(v*scale) for v in data))
    if sys.byteorder!='little':
        samples.byteswap()
    with wave.open(str(dest/'efek.wav'),'wb') as w:
        w.setparams((1,2,rate,len(samples),'NONE','NONE'))
        w.writeframes(samples.tobytes())
