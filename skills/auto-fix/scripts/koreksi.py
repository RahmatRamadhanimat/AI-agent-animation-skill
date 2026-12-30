"""Usulkan koreksi terbatas pada salinan rencana. Selalu audit kembali hasilnya."""
from copy import deepcopy


def repair(plan,report):
    result=deepcopy(plan)
    edits=[]
    l,t,r,b=plan['margin']
    for shot in result['shots']:
        zoom=shot.get('zoom',1)
        base=shot.get('bottom',.06)
        scale,lift=1.,0.
        for error in report['issues']:
            if error['shot']!=shot['id'] or error['kind']!='margin':
                continue
            x,y,X,Y=error['rect']
            if error['name']=='subtitle':
                if 'bawah' in error['sides']:
                    lift=max(lift,Y-(1-b)+.014)
                continue
            for extent,available in zip((.5-x,.5-y,X-.5,Y-.5),(.5-l,.5-t,.5-r,.5-b)):
                if extent>=available:
                    scale=min(scale,(available-.012)/extent)
        changes={}
        if .65<=scale<1 and zoom*scale>=.5:
            changes['zoom']=round(zoom*scale,6)
        if 0<lift<=.16 and base+lift<=.35:
            changes['bottom']=round(base+lift,6)
        if changes:
            edits.append(dict(shot=shot['id'],start=shot['start'],end=shot['end'],
                              before={k:zoom if k=='zoom' else base for k in changes},after=changes))
            shot.update(changes)
    return result,edits
