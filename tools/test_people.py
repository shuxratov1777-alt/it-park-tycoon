"""Builds every 3D person once and checks the staff portraits. Run from the project folder: python tools/test_people.py"""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    args = ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"]
    browser = p.chromium.launch(args=args) if Path(p.chromium.executable_path).exists() else p.chromium.launch(channel="chrome", args=args)
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((Path(__file__).resolve().parent.parent / "index.html").as_uri() + '?play=tower')
    page.wait_for_timeout(800)
    result = page.evaluate("""()=>{const F=Crew.people(),bad=[];
      SIT.forEach((q,i)=>{const w='lwkbur'.includes(F.LOOKS[i][0]);if(w!==lookOf(q.h).long)bad.push(q.n+': look and portrait differ');
        const o=F.human(i,w,'case');for(const m of ['calm','happy','unsure','cross']){o.feel(m);o.speak(m==='happy');F.gait(o,.03,true)}
        o.root.traverse(x=>{if(x.isMesh&&[...x.geometry.attributes.position.array].some(Number.isNaN))bad.push(q.n+': broken shape')})});
      let staff=0;for(const f in PLAN)PLAN[f].forEach((r,i)=>{if(r[1]){staff++;if(!Crew.photo(+f,i))bad.push('no portrait '+f+'/'+i)}});
      return {people:SIT.length,staff,problems:bad}}""")
    print(result, errors)
    assert not result["problems"] and not errors
    browser.close()
