"""Slope, intercept, signed displacement and SVG geometry at mobile width."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect

base = os.environ.get('MATH_REFERENCE_URL', 'http://localhost:8000/')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':320,'height':740}, is_mobile=True,
                            has_touch=True, color_scheme='dark')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base)
    page.get_by_role('button', name='Functions', exact=True).click()
    card = page.locator('.card').filter(has_text='Slope & Intercept')
    for query in ['slope','intercept','linear equation','rise','run','slope-intercept form']:
        page.locator('#search').fill(query)
        expect(card).to_have_count(1)
    card.click()
    expect(page.locator('h1')).to_have_text('Slope & Intercept')
    assert not page.locator('details').evaluate('el=>el.open')
    assert page.locator('.info a').count() == 6
    assert page.locator('.workspace button').count() == 4
    assert page.locator('input').evaluate_all('els=>els.map(e=>[e.type,+e.min,+e.max,+e.step,+e.value])') == [
        ['range',-3,3,.5,1.5], ['range',-5,5,.5,2], ['range',-4,4,.5,2]]
    expect(page.locator('#si-equation')).to_have_text('y = 1.5x + 2')
    expect(page.locator('#si-change')).to_have_text('+3')
    initial = page.locator('.workspace').inner_html()
    for m2 in range(-6,7):
        page.evaluate("""m=>{
          const $=selector=>document.querySelector(selector);
          const attr=(el,key)=>Number(el.getAttribute(key));
          const near=(a,b)=>Math.abs(a-b)<.001;
          const svg=$('.plot'), height=svg.clientHeight;
          $('#si-m').value=m;
          for(let b=-5;b<=5;b+=.5){
            $('#si-b').value=b;
            let equation;
            for(let x=-4;x<=4;x+=.5){
              const check=(ok,msg)=>{if(!ok)throw Error([m,b,x,msg].join(' '))};
              $('#si-x').value=x;
              $('#si-x').dispatchEvent(new Event('input'));
              const y=m*x+b, value=id=>Number($(id).value.replace('−','-'));
              check(value('#si-change')===m*x && value('#si-final')===y && value('#si-start')===b,'values');
              equation ??= $('#si-equation').textContent;
              check(equation===$('#si-equation').textContent,'equation changed');
              const bars=[...document.querySelectorAll('#si-number line')];
              const [start,change,result]=bars.map(el=>[attr(el,'x1'),attr(el,'x2')]);
              const unit=146/Math.max(4,Math.ceil(Math.max(Math.abs(b),Math.abs(y))));
              check(start[0]===170 && result[0]===170 && near(start[1],170+b*unit),'start');
              check(start[1]===change[0] && near(change[1]-change[0],m*x*unit),'direction');
              check(change[1]===result[1] && near(result[1],170+y*unit) && result[1]===attr($('#si-end'),'cx'),'end');
              const B=attr($('#si-origin-b'),'cy'), P=attr($('#si-point'),'cx'), Q=attr($('#si-point'),'cy');
              check(near(Q,B-m*(P-180)),'point on line');
              check(svg.clientHeight===height,'stable graph');
              const rects=[...svg.querySelectorAll('text')].map(t=>t.getBBox());
              for(const [i,r] of rects.entries()){
                check(r.x>=0 && r.y>=0 && r.x+r.width<=340 && r.y+r.height<=340,'clipped text');
                for(const s of rects.slice(0,i)){
                  check(r.x>=s.x+s.width || s.x>=r.x+r.width || r.y>=s.y+s.height || s.y>=r.y+r.height,'overlap');
                }
              }
            }
          }
        }""",m2/2)
    for m in [-1,0,1]:
        shortcut = page.locator(f'[data-slope="{m}"]')
        shortcut.click()
        expect(shortcut).to_have_attribute('aria-pressed','true')
        assert page.locator('input').evaluate_all('els=>els.map(e=>+e.value)') == [m,5,4]
    page.get_by_role('button', name='Reset').click()
    assert page.locator('.workspace').inner_html() == initial
    assert not errors, errors
    browser.close()
    print('PASS: 4641 mobile states, label bounds, signed segments, shortcuts and reset')
