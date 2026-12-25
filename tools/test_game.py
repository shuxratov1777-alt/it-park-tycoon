"""Plays every question in the real game and checks that it ends solved.
Needs Python and Playwright:  pip install playwright   then   python -m playwright install chromium
Run from the project folder:  python tools/test_game.py"""
from pathlib import Path
from playwright.sync_api import sync_playwright

page_url = (Path(__file__).resolve().parent.parent / "index.html").as_uri() + '?play=tower'
PLAY = """()=>{const bad=[];let n=0,worst=0;
const run=ph=>{let t=0;while(S.story.ph===ph&&t<90){walk(1/30);storyTick(1/30,1/30);t+=1/30}return t};
for(let i=0;i<SIT.length;i++)for(const order of [[0,1,2],[1,2,0],[2,0,1]]){n++;const s=S.story;
 Object.assign(s,{i,ph:'ask',pick:null,at:5,trail:[],asked:[],said:null,miss:[]});S.floor=5;document.querySelector('#tstory').click();
 for(let k=0;k<240;k++){walk(1/30);storyTick(1/30,1/30)}
 let time=0,guard=0;const q=[...order];document.querySelector('#ans'+q.shift()).click();
 while(s.ph!=='result'&&guard++<9){time+=run('go');const c=SIT[i].a[s.pick];if(c.to!=null&&S.floor!==c.f)bad.push(['wrong floor',i,order]);
  if(s.ph==='sent'){const r=document.querySelector('[data-story=refer]');if(r)r.click();else{let k=q.shift();while(document.querySelector('#ans'+k).disabled)k=q.shift();document.querySelector('#ans'+k).click()}}
  else if(s.ph==='plan')time+=run('plan');else if(s.ph==='check')document.querySelector('[data-chk="1"]').click()}
 worst=Math.max(worst,time);if(s.ph!=='result')bad.push(['not solved',i,order,s.ph])}
return {games:n,problems:bad,longest_seconds:Math.round(worst)}}"""

with sync_playwright() as p:
    browser = p.chromium.launch() if Path(p.chromium.executable_path).exists() else p.chromium.launch(channel='chrome')
    for width, height in ((1280, 800), (390, 800)):
        page = browser.new_context(viewport={"width": width, "height": height}).new_page()
        page.on("pageerror", lambda e: print("PAGE ERROR:", e))
        page.route('https://**', lambda route: route.abort())
        page.goto(page_url, wait_until="domcontentloaded")
        page.wait_for_timeout(500)
        if width > 1000:
            print(page.evaluate(PLAY))
        print(f"{width}px wide, sideways scroll:", page.evaluate("document.documentElement.scrollWidth > innerWidth"))
    browser.close()
