"""Check local artwork, floor controls, marker focus and zoom in the playable game."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome")
    for width in [1440,390]:
        page=browser.new_page(viewport={"width":width,"height":900})
        page.set_default_timeout(8000)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto((root/"index.html").as_uri() + '?play=tower'); page.evaluate("()=>Guide.finish(true)")
        page.wait_for_function("typeof Overview!=='undefined' && !!W")
        page.evaluate("""async()=>{
          for(const name of [...Object.keys(PLAN).map(f=>'floor-'+f),'kit','commute','towers']){
            const i=new Image(); i.src='assets/'+name+'.webp'; await i.decode()
          }
        }""")
        page.wait_for_timeout(3800)
        if width>1000 and Path('work').is_dir():page.screenshot(path='work/tower.jpg',quality=95)
        for f in (6,9,10,11,5):
            page.click(f'#tower [data-floor="{f}"]')
            page.wait_for_timeout(240)
            assert page.evaluate("S.floor")==f
            assert page.evaluate("Overview.render()")
        x,y=page.evaluate("""()=>{const [x,y,w,d]=FLOORS[5].rooms[roomOf(SIT[0].a[1])];
          const [u,v]=P(x+w/2,y+d/2,.9),r=cv.getBoundingClientRect();return [u+r.left,v+r.top]}""")
        page.mouse.click(x,y)
        assert page.evaluate("document.activeElement.id==='ans1'&&S.story.ph==='ask'")
        page.click('#zi')
        assert page.evaluate("zm>1")
        page.click('#zo')
        page.click('#parkBtn')
        page.wait_for_selector('.aerial img')
        page.evaluate('document.querySelector(".aerial img").decode()')
        if width>1000 and Path('work').is_dir():page.screenshot(path='work/campus-new.jpg',quality=95)
        assert not errors,errors
        print(width,'overview, controls and local artwork passed')
        page.close()
    browser.close()
