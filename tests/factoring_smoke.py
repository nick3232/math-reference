"""Area equivalence, label fit and stable geometry at both phone sizes."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect

base = os.environ.get('MATH_REFERENCE_URL', 'http://localhost:8000/')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':360,'height':640}, is_mobile=True,
                            has_touch=True, color_scheme='dark')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base)
    page.get_by_role('button', name='Functions', exact=True).click()
    card = page.locator('.card').filter(has_text='Expanding & Factoring')
    for query in ['expanding','factoring','factorization','algebra','quadratic','binomial',
                  'distributive property','area model','perfect square']:
        page.locator('#search').fill(query)
        expect(card).to_have_count(1)
    card.click()
    expect(page.locator('h1')).to_have_text('Expanding & Factoring')
    assert not page.locator('details').evaluate('el=>el.open')
    assert '16 + 20 + 6 = 42' in page.locator('details').text_content()
    assert page.locator('.info a').count() == 4
    assert page.locator('button').count() == 3
    assert page.locator('input').evaluate_all('els=>els.map(e=>[e.type,+e.min,+e.max,+e.step,+e.value])') == [
        ['range',1,5,1,2], ['range',1,5,1,3], ['range',1,6,1,4]]
    expect(page.locator('#ef-expanded')).to_have_attribute('aria-pressed','true')
    expect(page.locator('#ef-total')).to_have_text('Total area = 42 square units')
    initial = page.locator('.workspace').inner_html()
    for width,height in [(360,640),(390,844)]:
        page.set_viewport_size({'width':width,'height':height})
        page.evaluate("""()=>{
          const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
          const box=el=>el.getBoundingClientRect(), near=(a,b)=>Math.abs(a-b)<.05;
          const inputs=all('input'), svg=$('.plot');
          const fixed=()=>[box(svg).height,...inputs.map(el=>box(el).top+scrollY)].join();
          const layout=fixed();
          for(let a=1;a<=5;a++)for(let b=1;b<=5;b++)for(let x=1;x<=6;x++){
            const check=(ok,msg)=>{if(!ok)throw Error([innerWidth,a,b,x,msg].join(' '))};
            const values=[a,b,x], areas=[x*x,a*x,b*x,a*b], total=(x+a)*(x+b);
            const mode=$('[aria-pressed=true]');
            inputs.forEach((el,i)=>el.value=values[i]);
            inputs[2].dispatchEvent(new Event('input'));
            check(mode.getAttribute('aria-pressed')==='true','mode preserved');
            check($('#ef-product').value==='(x + '+a+')(x + '+b+')','product');
            check($('#ef-sum').value==='x² + '+(a+b)+'x + '+a*b,'sum');
            check($('#ef-square').hidden===(a!==b),'square');
            let outer;
            for(const view of ['expanded','factored']){
              $('#ef-'+view).click();
              check(inputs.every((el,i)=>+el.value===values[i]),'parameters');
              const bounds=box(svg), rect=box($('#ef-rectangle')), scale=rect.width/(x+a);
              check(fixed()===layout && bounds.bottom<=innerHeight,'stable diagram');
              check(near(rect.height,scale*(x+b)),'uniform scale');
              if(outer)check(['x','y','width','height'].every(k=>near(outer[k],rect[k])),'mode shift');
              outer=rect;
              check(document.documentElement.scrollWidth<=innerWidth,'page overflow');
              const cells=all('.ef-cell');
              check(cells.length===(view==='expanded'?4:1),'region count');
              const term=n=>n===1?'x':n+'x';
              cells.forEach((cell,i)=>{
                const r=box(cell.querySelector('rect'));
                if(view==='expanded'){
                  check(near(r.width,scale*(i%2?a:x)) && near(r.height,scale*(i>=2?b:x)),'cell scale');
                  check(near(r.x,rect.x+(i%2?x*scale:0)) && near(r.y,rect.y+(i>=2?x*scale:0)),'cell position');
                  check(cell.querySelector('text').textContent===['x²',term(a),term(b),String(a*b)][i],'symbol');
                }
                const value=cell.querySelector('.ef-value');
                if(value)check(value.textContent==='Area = '+(cells.length===1?total:areas[i]),'area');
                for(const t of cell.querySelectorAll('text')){
                  const l=box(t);
                  check(l.left>=r.left && l.right<=r.right && l.top>=r.top && l.bottom<=r.bottom,'cell label');
                }
              });
              const labels=all('.plot text').map(box);
              labels.forEach((l,i)=>{
                check(l.left>=bounds.left && l.right<=bounds.right && l.top>=bounds.top && l.bottom<=bounds.bottom,'bounds');
                for(const s of labels.slice(0,i))check(l.left>=s.right || l.right<=s.left || l.bottom<=s.top || l.top>=s.bottom,'overlap');
              });
              const full=box($('#ef-whole')).width;
              check(near(full,box($('#ef-parts')).width) && +$('#ef-whole').textContent===total,'total bar');
              const parts=all('#ef-parts span');
              check(getComputedStyle(parts[1]).backgroundColor===getComputedStyle(parts[2]).backgroundColor,'like terms');
              parts.forEach((s,i)=>{
                check(near(box(s).width,full*areas[i]/total) && +s.textContent===areas[i],'segment');
                check(box(s.firstElementChild).width<=box(s).width,'bar label');
              });
            }
          }
        }""")
        page.evaluate("document.querySelector('#ef-reset').click()")
        assert page.locator('.workspace').inner_html() == initial
        assert page.locator('input').evaluate_all('els=>els.map(e=>+e.value)') == [2,3,4]
    assert not errors, errors
    browser.close()
    print('PASS: all 150 rectangles in both modes and both mobile sizes, search, labels, bars and reset')
