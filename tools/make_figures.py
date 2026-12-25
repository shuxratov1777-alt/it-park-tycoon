"""Draws assets/commute.webp again: 8 people x 8 directions x 13 frames (12 steps and standing), from js/folk.js.
Needs Python, Playwright and Pillow. Run from the project folder: python tools/make_figures.py"""
import base64
import io
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    args=["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]
    b=p.chromium.launch(args=args) if Path(p.chromium.executable_path).exists() else p.chromium.launch(channel="chrome",args=args);g=b.new_page()
    g.goto((ROOT/"index.html").as_uri() + '?play=tower');g.wait_for_timeout(1200)
    sh=Image.new('RGBA',(13*96,64*160))
    for v,(id,f) in enumerate([(0,1),(1,0),(31,1),(29,0),(55,1),(47,0),(30,1),(45,0)]):
        r=g.evaluate("""([id,f])=>{const Q=THREE,F=Crew.people(),e=new Q.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});e.setSize(192,320,false);
        const sc=new Q.Scene();sc.add(new Q.HemisphereLight(0xfff9ee,0xcabfb6,1.7));const l=new Q.DirectionalLight(0xffedd2,1.7);l.position.set(2,3,4);sc.add(l);
        const c=new Q.OrthographicCamera(-.756,.756,2.034,-.486,.1,20);c.position.set(0,5,8.66);c.lookAt(0,0,0);
        const out=document.createElement('canvas');out.width=13*96;out.height=8*160;const k=out.getContext('2d');k.imageSmoothingQuality='high';
        for(let a=0;a<8;a++)for(let i=0;i<13;i++){const o=F.human(id,!!f,'case');o.phase=1;sc.add(o.root);o.root.rotation.y=a*Math.PI/4;if(i<12){o.weight=1;o.stride=i/12;o.speed=0;F.gait(o,.0001,true)}else F.gait(o,.0001,false);
          e.render(sc,c);const x=i*96,y=a*160;const q=k.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'#0b151a88');q.addColorStop(1,'#0b151a00');k.save();k.translate(x+48,y+129);k.scale(24,11);k.fillStyle=q;k.beginPath();k.arc(0,0,1,0,7);k.fill();k.restore();
          k.drawImage(e.domElement,x,y,96,160);sc.remove(o.root)}
        e.dispose();e.forceContextLoss();return out.toDataURL('image/png')}""",[id,f])
        sh.paste(Image.open(io.BytesIO(base64.b64decode(r.split(',')[1]))),(0,v*8*160))
    sh.save(ROOT/'assets'/'commute.webp');print(sh.size);b.close()
