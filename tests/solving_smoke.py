"""Guided balance, stable operation buttons and mobile viewport checks."""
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
    card = page.locator('.card').filter(has_text='Solving Linear Equations')
    for query in ['algebra','equations','solving','unknown','equality','balance','inverse operations']:
        page.locator('#search').fill(query)
        expect(card).to_have_count(1)
    card.click()
    expect(page.locator('h1')).to_have_text('Solving Linear Equations')
    assert not page.locator('details').evaluate('el=>el.open')
    assert page.locator('.info a').count() == 5
    assert page.locator('.workspace').count() == 2
    assert page.locator('button').count() == 3
    assert page.locator('input').evaluate_all('els=>els.map(e=>[e.type,+e.min,+e.max,+e.step,+e.value])') == [
        ['range',1,4,1,2], ['range',1,5,1,3], ['range',1,5,1,3]]
    expect(page.locator('#solve-equation')).to_have_text('2x + 3 = 9')
    initial = page.locator('.solve-card').inner_html()
    for width,height in [(360,640),(390,844)]:
        page.set_viewport_size({'width':width,'height':height})
        page.evaluate("""()=>{
          const $=s=>document.querySelector(s);
          const inputs=[...document.querySelectorAll('input')];
          const next=$('#solve-next'),back=$('#solve-back');
          const box=el=>el.getBoundingClientRect();
          const fixed=()=>[box(next).top,box(next).left,box(back).top,box($('.plot')).height].join();
          const layout=fixed();
          const change=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))};
          for(let a=1;a<=4;a++)for(let b=1;b<=5;b++)for(let x=1;x<=5;x++){
            const values=[a,b,x], c=a*x+b, steps=a===1?2:3;
            const check=(ok,msg)=>{if(!ok)throw Error([innerWidth,a,b,x,msg].join(' '))};
            inputs.forEach((el,i)=>change(el,values[i]));
            function verify(step){
              const solved=step===steps, n=solved?1:a, units=step===1?b:0;
              const left=(n===1?'x':n+'x')+(units?' + '+b:'');
              const right=n*x+units;
              check($('#solve-equation').value===left+' = '+right,'equation');
              check($('#solve-step').textContent==='Step '+step+' of '+steps,'step');
              check(back.disabled===(step===1),'back');
              check(next.textContent===(solved?'Solve again':step===1?'Subtract '+b:'Divide by '+a),'operation');
              check($('#solve-left-label').textContent===left && +$('#solve-right-label').textContent===right,'labels');
              check($('#solve-message').textContent.includes('Solution verified')===solved,'verification visibility');
              if(solved)check($('#solve-message span').textContent===(a===1?x:a+'('+x+')')+' + '+b+' = '+c,'substitution');
              const svg=$('.plot'),beam=$('#solve-beam');
              check(beam.getBBox().height===0,'horizontal beam');
              check(fixed()===layout && box(next).bottom<=innerHeight && box($('#solve-equation')).top>=0,'viewport');
              check(svg.querySelectorAll('.solve-unknown').length===n,'unknown blocks');
              for(const [side,count,center] of [['left',units,77],['right',right,263]]){
                const group=$('#solve-'+side);
                check(group.querySelectorAll('.solve-unit').length===count,'units');
                const r=group.getBBox();
                check(r.x>=center-64 && r.x+r.width<=center+64 && r.y>=0 && r.y+r.height<=116,'block bounds');
              }
            }
            verify(1);
            for(let i=2;i<=steps;i++){next.click();verify(i)}
            for(let i=steps-1;i>=1;i--){back.click();verify(i)}
            for(let i=0;i<steps;i++)next.click();
            verify(1);
            check(inputs.every((el,i)=>+el.value===values[i]),'solve again');
          }
          for(const el of inputs){
            while(next.textContent!=='Solve again')next.click();
            change(el,1);
            if(!back.disabled || $('#solve-message strong'))throw Error('slider restart');
          }
        }""")
        page.evaluate("document.querySelector('#solve-reset').click()")
        assert page.locator('.solve-card').inner_html() == initial
        assert page.locator('input').evaluate_all('els=>els.map(e=>+e.value)') == [2,3,3]
        for expected in ['2x = 6','x = 3','2x + 3 = 9']:
            page.locator('#solve-next').tap()
            expect(page.locator('#solve-equation')).to_have_text(expected)
            assert page.evaluate('scrollY') == 0
    assert not errors, errors
    browser.close()
    print('PASS: 100 equations at both phone sizes, block bounds, stable controls, verification and reset')
