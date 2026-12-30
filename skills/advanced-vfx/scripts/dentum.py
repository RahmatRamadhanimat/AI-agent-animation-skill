"""Sintesis efek suara dari waktu tumbukan fisika, tanpa jaringan."""
import wave
import math
from pathlib import Path
import numpy as np


def effects(sim,rate=24000,seed=148):
    rng=np.random.default_rng(seed)
    result=np.zeros(round(sim['frames']*rate/sim['fps']))
    def add(at,length,sampler):
        start=round(rate*at)
        n=min(len(result)-start,round(rate*length))
        if start>=len(result):
            return
        if start<0 or n<=0:
            raise ValueError('Efek di luar waktu adegan')
        t=np.arange(n)/rate
        result[start:start+n]+=sampler(t)*np.minimum(1,(n-np.arange(n))/96)

    def wind(t):
        u=t/max(t[-1],.001)
        source=rng.standard_normal(len(t))
        noise=np.convolve(source,np.ones(min(13,len(t)))/min(13,len(t)),'same')
        envelope=np.maximum(0,np.sin(math.pi*u))**1.6
        phase=2*np.pi*(135*t+55*t**2+3*np.sin(12*t))
        return envelope*(noise*.24+.09*np.sin(phase)+.054*np.sin(phase*1.009))

    if not sim['events'] or any(not 0<=h['at']<sim['frames']/sim['fps'] or not 0<=h['speed']<math.inf for h in sim['events']):
        raise ValueError('Daftar benturan kosong atau tidak valid')
    first=sim['events'][0]['at']
    add(sim['portalStart'],first-sim['portalStart'],wind)
    # Satu ledakan bass, benturan kayu dan serpihan es. Setiap pantulan makin lirih.
    for event in sim['events']:
        level=min(1,event['speed']/4.8)
        def thud(t):
            bass=np.sin(2*math.pi*(48*t+1.64*(1-np.exp(-60*t))))
            hit=rng.normal(size=len(t))*np.exp(-92*t)*.15
            return level*(.41*bass*np.exp(-6*t)+.16*np.sin(2*np.pi*178*t)*np.exp(-28*t)+hit)
        add(event['at'],.81,thud)
        for _ in range(15):
            hz=rng.uniform(1360,4850)
            decay=rng.uniform(10,38)
            delay=rng.uniform(0,.30*level)
            add(event['at']+delay,.37,lambda t:level*.045*np.sin(2*math.pi*hz*t)*np.exp(-decay*t))
    return result


def mix(path,sim):
    path=Path(path)
    with wave.open(str(path)) as w:
        rate=w.getframerate()
        if (w.getsampwidth(),w.getnchannels())!=(2,1):
            raise ValueError('Master harus WAV mono PCM16')
        dialogue=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768.
    layer=effects(sim,rate)
    if len(layer)!=len(dialogue):
        raise ValueError('Durasi master berbeda')
    track=dialogue+layer
    track*=min(1,.95/max(.001,np.max(np.abs(track))))
    with wave.open(str(path),'wb') as w:
        w.setparams((1,2,rate,0,'NONE','not compressed'))
        w.writeframes(np.rint(track*32768).astype('<i2').tobytes())
