"""Check the bounded branching tree for every slider combination."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect

base = os.environ.get('MATH_REFERENCE_URL', 'http://localhost:8000/')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':320, 'height':740}, is_mobile=True,
                            has_touch=True, color_scheme='dark')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base)
    page.get_by_role('button', name='Probability & Statistics', exact=True).click()
    page.locator('#search').fill('Combinatorial Explosion')
    page.locator('.card').click()
    expect(page.locator('h1')).to_have_text('Combinatorial Explosion')
    assert page.locator('.workspace button').count() == 1
    assert page.locator('.info a').count() == 5
    assert not page.locator('details').evaluate('el=>el.open')
    assert page.locator('input').evaluate_all('els=>els.map(e=>[e.type,e.min,e.max,e.step,e.value])') == [
        ['range','2','5','1','2'], ['range','1','20','1','3']]
    expect(page.locator('#ce-time')).to_have_text('8 microseconds')
    initial = page.locator('.workspace').inner_html()
    page.evaluate("""() => {
      const $ = selector=>document.querySelector(selector);
      const svg = $('.plot');
      for(let b=2;b<=5;b++) for(let d=1;d<=20;d++){
        const check = (ok,msg)=>{if(!ok) throw Error([b,d,msg].join(' '))};
        $('#ce-b').value=b;
        $('#ce-d').value=d;
        $('#ce-d').dispatchEvent(new Event('input'));
        const total=(b**d).toLocaleString('en-US');
        check($('#ce-total').value===total && $('#ce-result').textContent.endsWith(' = '+total),'exact total');
        const rows = [...svg.querySelectorAll('[data-level]')];
        const expected = Array.from({length:d+1},(_,k)=>k).filter(k=>k<=5||k%5===0||k===d);
        check(rows.map(el=>el.dataset.level).join()===expected.join(),'levels');
        check(rows.length<=9 && svg.querySelectorAll('*').length<120,'bounded tree');
        const gaps = [...svg.querySelectorAll('.ce-gap')];
        const path = svg.querySelector('path').getAttribute('d');
        const bounds = svg.getBoundingClientRect();
        check(bounds.height<=432 && document.documentElement.scrollWidth<=innerWidth,'layout');
        check($('#ce-total').scrollWidth<=$('#ce-total').clientWidth,'total fits');
        check($('#ce-caption').textContent.includes('Striped')===(b**d>32),'caption');
        check($('#ce-caption').textContent.includes('ellipses')===(gaps.length>0),'gap caption');
        let pitch = Infinity;
        rows.forEach((row,i)=>{
          const k = expected[i], n = b**k;
          const nodes = [...row.querySelectorAll('circle')], band = row.querySelector('.ce-band');
          check(nodes.length===(n<=32?n:0) && Boolean(band)===(n>32),'compression');
          check(row.classList.contains('ce-final')===(k===d),'highlight');
          if(band){
            const next = +row.querySelector('pattern').getAttribute('width');
            check(next<=pitch && next>=2.49,'stripe density');
            pitch=next;
          }
          const label=row.querySelector('.ce-count').getBoundingClientRect();
          const shape=(band||nodes.at(-1)).getBoundingClientRect();
          check(shape.right<label.left && label.right<=bounds.right && label.bottom<=bounds.bottom,'labels');
          if(!i)return;
          const y=48*i;
          const skipped=k>expected[i-1]+1;
          check(gaps.some(el=>+el.getAttribute('y')===y+6)===skipped,'ellipsis position');
          if(skipped)check(!path.includes(' '+(y-24)+'L')&&!path.includes(' '+(y-16)+'v'),'gap connections');
          const parents=rows[i-1].querySelectorAll('circle');
          nodes.forEach((node,j)=>{
            const parent=parents[Math.floor(j/b)];
            const point=el=>el.getAttribute('cx')+' '+el.getAttribute('cy');
            check(path.includes('M'+point(parent)+'L'+point(node)),'parent-child edge');
          });
          if(band && parents.length && !skipped)for(const parent of parents){
            check(path.includes('M'+parent.getAttribute('cx')+' '+(y-24)+'L'),'band connection');
          }
        });
      }
    }""")
    expect(page.locator('#ce-time')).to_have_text('3.02 years')
    page.get_by_role('button', name='Reset').click()
    assert page.locator('.workspace').inner_html() == initial
    assert not errors, errors
    browser.close()
    print('PASS: all 80 trees, exact totals, mobile bounds, connections, gaps and reset')
