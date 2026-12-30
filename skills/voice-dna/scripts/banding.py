"""Bandingkan ketinggian nada dan level dua rekaman dialog bersih. Memerlukan NumPy."""
import argparse
import json
import math
from pathlib import Path
import wave

import numpy as np


def measure(path):
    with wave.open(str(path),'rb') as stream:
        if stream.getsampwidth()!=2 or stream.getnchannels()!=1:
            raise ValueError('Gunakan WAV PCM16 mono')
        rate=stream.getframerate()
        samples=stream.getnframes()
        x=np.frombuffer(stream.readframes(samples),dtype='<i2').astype(np.float64)/32768
    if not 8000<=rate<=96000 or samples!=len(x) or len(x)<rate*.12:
        raise ValueError('Periksa panjang dan laju sampel WAV')
    clipped=int(np.count_nonzero(np.abs(x)>=32767/32768))
    x-=np.mean(x)
    width=round(.048*rate)
    step=round(.012*rate)
    win=np.hanning(width)
    scores=[]
    levels=[]
    # Korelasi ternormalisasi. Hanya jendela berkala yang dipakai untuk estimasi nada.
    for start in range(0,len(x)-width+1,step):
        frame=x[start:start+width]
        rms=float(np.sqrt(np.mean(frame**2)))
        if rms < .003:
            continue
        levels.append(rms)
        y=(frame-frame.mean())*win
        spectrum=np.fft.rfft(y,n=2*width)
        corr=np.fft.irfft(spectrum*spectrum.conj(),n=2*width)[:width]
        if corr[0]<1e-8:
            continue
        corr/=corr[0]
        peaks=1+np.flatnonzero((corr[1:-1]>=corr[:-2]) & (corr[1:-1]>corr[2:]))
        peaks=peaks[(peaks>=rate/420) & (peaks<=rate/65)]
        if len(peaks):
            lag=peaks[np.argmax(corr[peaks])]
            if corr[lag]>.42:
                scores.append(rate/lag)
    return {'pitchHz':round(float(np.median(scores)),1) if len(scores)>=6 else None,
            'activeDb':round(float(20*np.log10(np.median(levels))),1) if levels else None,
            'periodicWindows':len(scores),'clippedSamples':clipped}


def compare(reference,take):
    x,y=measure(reference),measure(take)
    flags=[]
    if y['clippedSamples']:
        flags.append('Puncak sampel mencapai batas')
    delta=None
    if x['pitchHz'] is None or y['pitchHz'] is None:
        flags.append('Nada belum bisa diukur')
    else:
        delta=round(12*math.log2(y['pitchHz']/x['pitchHz']),2)
        if abs(delta)>=5:
            flags.append('Tinjau perubahan tinggi nada')
    if x['activeDb'] is not None and y['activeDb'] is not None and abs(x['activeDb']-y['activeDb'])>=6:
        flags.append('Tinjau perubahan volume')
    return dict(reference=x,take=y,semitones=delta,review=flags)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('reference',type=Path)
    p.add_argument('take',type=Path)
    a=p.parse_args()
    try:
        print(json.dumps(compare(a.reference,a.take),indent=2))
    except (OSError,wave.Error,ValueError,EOFError) as ex:
        p.error(str(ex))
