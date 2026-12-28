from cap import *
c=Cap(1280,720,url=GAME+'?play=tower')
for u in ['u0','u1','u2','u5','u6','u7','u10','u11','u22','u24','u31','u32']:
    print(u, c.js(f"()=>Work.unit('{u}').name[0]+' :: '+Work.positionsOf('{u}').map(p=>p.rank+(p.exclusive?'*':'')+':'+p.name[0]+'x'+p.count).join(' | ')"))
c.close()
