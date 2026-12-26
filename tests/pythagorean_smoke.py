"""Check all reachable triangles, including label bounds and area proportions."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect

base = os.environ.get('MATH_REFERENCE_URL', 'http://localhost:8000/')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':320,'height':750}, is_mobile=True,
                            has_touch=True, color_scheme='dark')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base)
    page.locator('#search').fill('Pythagorean')
    page.locator('.card').click()
    expect(page.locator('h1')).to_have_text('Pythagorean Theorem')
    assert not page.locator('details').evaluate('el=>el.open')
    assert page.locator('.info a').count() == 4
    inputs = page.locator('input')
    assert inputs.evaluate_all('els=>els.map(e=>[e.type,e.min,e.max,e.step])') == [['range','1','10','0.5']]*2

    def check_preset(a,b,c):
        assert inputs.evaluate_all('els=>els.map(e=>e.valueAsNumber)') == [a,b]
        expect(page.locator('.metrics output')).to_have_text(list(map(str,[a,b,c])))
        expect(page.locator('[aria-pressed=true]')).to_have_text(f'{a}–{b}–{c}')

    check_preset(3,4,5)
    initial = page.locator('.workspace').inner_html()
    page.get_by_text('6–8–10', exact=True).click()
    check_preset(6,8,10)
    page.get_by_text('3–4–5', exact=True).click()
    check_preset(3,4,5)
    page.evaluate("""() => {
      const $ = selector=>document.querySelector(selector);
      const svg = $('.plot'), bounds = svg.getBoundingClientRect();
      const near = (x,y)=>Math.abs(x-y)<.001;
      for(let a=1;a<=10;a+=.5) for(let b=1;b<=10;b+=.5) {
        const check = (ok,msg)=>{if(!ok)throw Error([a,b,msg].join(' '))};
        $('#py-a').value=a;
        $('#py-b').value=b;
        $('#py-b').dispatchEvent(new Event('input'));
        const total=a*a+b*b, c=Math.hypot(a,b), rounded=+c.toFixed(2);
        check(+$('#py-length-c').value===rounded,'length');
        check($('#py-sub').textContent===a+'² + '+b+'² = '+total,'substitution');
        check($('#py-sum').textContent===a*a+' + '+b*b+' = '+total,'areas');
        check($('#py-root').textContent==='c = √'+total+(rounded**2===total?' = ':' ≈ ')+rounded,'root');
        const [o,r,t]=$('#py-triangle').points;
        check(o.x===t.x && o.y===r.y && near(r.x/a,-t.y/b),'right angle');
        for(const [side,area] of Object.entries({a:a*a,b:b*b,c:total})){
          const group=$('#py-square-'+side);
          check(+group.querySelector('text').textContent===area,'label');
          const bar=$('.py-bar .py-'+side);
          check(+bar.textContent===area && near(bar.getBoundingClientRect().width/bar.parentNode.clientWidth,area/total),'bar');
          const points=group.querySelector('polygon').points;
          const [p,q,u]=points;
          check(({a:u.y>0,b:u.x<0,c:u.x>r.x && u.y<0})[side],'external');
          for(let i=0;i<4;i++){
            const x=points[i],y=points[(i+1)%4],z=points[(i+2)%4];
            check(near(Math.hypot(x.x-y.x,x.y-y.y),Math.sqrt(area)*r.x/a),'edge');
            check(near(Math.hypot(x.x-z.x,x.y-z.y),Math.sqrt(2*area)*r.x/a),'diagonal');
          }
        }
        const box=svg.firstElementChild.getBoundingClientRect();
        check(box.left>bounds.left && box.top>bounds.top && box.right<bounds.right && box.bottom<bounds.bottom,'clipping');
        // Font metrics can extend a fraction of a pixel beyond a small square.
        check(Math.abs(box.left+box.right-2*bounds.left-bounds.width)<2 &&
              Math.abs(box.top+box.bottom-2*bounds.top-bounds.height)<2,'centering');
        for(const label of svg.querySelectorAll('text')){
          const rect=label.getBoundingClientRect();
          check(rect.left>=bounds.left && rect.right<=bounds.right && rect.top>=bounds.top && rect.bottom<=bounds.bottom,'text');
        }
      }
    }""")
    page.get_by_text('Reset', exact=True).click()
    check_preset(3,4,5)
    assert page.locator('.workspace').inner_html() == initial
    assert not errors, errors
    browser.close()
    print('PASS: all 361 triangles, areas, bars, labels, calculations, presets and reset')
