import { stat } from './charts.js';

export const pythagoreanConcept = {
  id:'pythagorean', title:'Pythagorean Theorem', category:'Functions',
  intro:'Adjust the two legs of a right triangle to see how their lengths determine the hypotenuse.',
  description:'Compare the areas of squares on the three sides of a right triangle.',
  equation:'a² + b² = c²',
  what:`In a right triangle, the squares of the perpendicular side lengths add up to the square of the hypotenuse. The hypotenuse lies opposite the right angle and is always the longest side.</p>
    <h2>Geometric interpretation</h2><p>The teal and purple squares together cover as much area as the amber square. The bars show those same areas side by side in the top row and as a single total below.</p>
    <h2>Calculating an unknown side</h2><p>Square each leg, add the results and take the square root to find c = √(a² + b²). If you know the hypotenuse and one leg, subtract instead to find the other leg, for example a = √(c² − b²).</p>
    <h2>Pythagorean triples</h2><p>Three positive integers satisfying a² + b² = c² form a Pythagorean triple. Multiplying all three by the same positive integer gives another triple. Doubling 3–4–5 gives 6–8–10. Try both shortcuts and compare the areas.`,
  useful:'Builders and carpenters check square corners with a 3–4–5 triangle. Surveyors use perpendicular measurements to calculate diagonal distances. In coordinate geometry, the legs are the horizontal and vertical changes between points. The same calculation gives vector magnitudes in navigation and engineering.',
  related:'Vector Addition · Trigonometric Functions · Polar Coordinates · Unit Circle'
};

const $ = selector => document.querySelector(selector);
const sides = ['a','b','c'];

function draw(svg, a, b, areas) {
  // With the right angle at (0,0), x spans [-b,a+b] and y spans [-a-b,a].
  // Reserve 18 units on every edge for labels and strokes in the fixed viewBox.
  const scale = 264 / (a + b + Math.max(a,b));
  const w = a * scale, h = b * scale;
  svg.firstElementChild.setAttribute('transform',`translate(${150-w/2} ${150+h/2})`);
  const origin = [0,0], right = [w,0], top = [0,-h];
  const marker = Math.min(10,w/4,h/4);
  $('#py-angle').setAttribute('d',`M0 ${-marker}h${marker}v${marker}`);
  $('#py-triangle').setAttribute('points',[origin,right,top].join(' '));

  function square(side, start, end, [dx,dy], label) {
    const group = $('#py-square-'+side);
    const offset = ([x,y]) => [x+dx,y+dy];
    group.querySelector('polygon').setAttribute('points',[start,end,offset(end),offset(start)].join(' '));
    const area = group.querySelector('.py-area');
    area.textContent = areas[side];
    const size = Math.hypot(dx,dy);
    area.style.fontSize = Math.max(11,Math.min(17, size*.8, size/(String(areas[side]).length*.6)))+'px';
    area.removeAttribute('textLength');
    if (size < 28 && String(areas[side]).length > 1) {
      area.setAttribute('textLength',size-2);
    }
    area.setAttribute('x',(start[0]+end[0]+dx)/2);
    area.setAttribute('y',(start[1]+end[1]+dy)/2);
    const letter = group.querySelector('.py-letter');
    letter.setAttribute('x',label[0]);
    letter.setAttribute('y',label[1]);
  }
  // For short legs move the letter beside the square to leave room for its area.
  square('a',origin,right,[0,w],w<32 ? [w+10,Math.min(w/2,w-12)] : [w/2,0]);
  square('b',origin,top,[-h,0],h<32 ? [Math.max(-h/2,8-h),-h-10] : [0,-h/2]);
  const fraction = w<36 ? .72 : h<36 ? .28 : .5;
  square('c',top,right,[h,-w],[w*fraction,-h*(1-fraction)]);
}

export function initPythagorean({ slider }) {
  const workspace = $('.workspace'), svg = $('.plot'), controls = $('#controls');
  workspace.classList.add('pythagorean');
  workspace.insertAdjacentHTML('afterbegin',`<div class="metrics" aria-live="polite">
    ${stat('Side a','py-length-a')}${stat('Side b','py-length-b')}${stat('Hypotenuse c','py-length-c')}</div>`);
  svg.setAttribute('viewBox','0 0 300 300');
  svg.innerHTML = `<g><polygon id="py-triangle" fill="var(--grid)"/>
    <path id="py-angle" fill="none" stroke="var(--ink)"/>
    ${sides.map(side=>`<g id="py-square-${side}" class="py-${side}">
      <polygon stroke="currentColor" fill="currentColor" fill-opacity=".16" stroke-width="1.6"/>
      <text class="py-area" lengthAdjust="spacingAndGlyphs"></text><text class="py-letter">${side}</text></g>`).join('')}</g>`;
  svg.insertAdjacentHTML('afterend','<p class="py-caption">Each square represents the area of its corresponding side squared.</p>');
  controls.innerHTML = `<div class="controls">
    ${slider('py-a','Horizontal side (a)',1,10,.5,3,'Bottom leg')}
    ${slider('py-b','Vertical side (b)',1,10,.5,4,'Left leg')}</div>
    <h2 id="py-triples">Pythagorean Triples</h2>
    <div class="network-tools dot-shortcuts" role="group" aria-labelledby="py-triples">
      <button data-factor="1">3–4–5</button><button data-factor="2">6–8–10</button></div>
    <section class="py-bars"><h2>Visual Area Relationship</h2>
      <div class="py-bar"><span class="py-a"><b></b></span><span class="py-b"><b></b></span></div>
      <small>Equals</small><div class="py-bar"><span class="py-c"><b></b></span></div></section>`;
  const panel = $('.equation-row');
  panel.classList.add('dot-live-content');
  panel.innerHTML = `<h2>Live Calculation</h2><div class="equation">${pythagoreanConcept.equation}</div>
    <div class="equation" id="py-sub"></div><div class="equation" id="py-sum"></div>
    <div class="equation" id="py-root"></div>`;
  controls.append(panel);
  controls.insertAdjacentHTML('beforeend','<div class="network-tools"><button id="py-reset">Reset</button></div>');

  const horizontal = $('#py-a'), vertical = $('#py-b');
  const shortcuts = controls.querySelectorAll('[data-factor]');
  function update() {
    const a = horizontal.valueAsNumber, b = vertical.valueAsNumber;
    const total = a*a+b*b, c = Math.sqrt(total);
    const areas = {a:a*a,b:b*b,c:total};
    const lengths = {a,b,c:Number(c.toFixed(2))};
    for (const side of sides) {
      $('#py-length-'+side).value = lengths[side];
      const segment = $('.py-bar .py-'+side);
      segment.style.width = 100*areas[side]/total+'%';
      segment.querySelector("b").textContent = areas[side];
      segment.classList.toggle('py-decimal', !Number.isInteger(areas[side]));
    }
    $('#py-a-value').value = a;
    $('#py-b-value').value = b;
    shortcuts.forEach(button=>{
      const factor = Number(button.dataset.factor);
      button.setAttribute('aria-pressed',a===3*factor && b===4*factor);
    });
    svg.setAttribute('aria-label',`Right triangle with legs ${a} and ${b}. The attached squares have areas ${areas.a}, ${areas.b} and ${total}.`);
    draw(svg,a,b,areas);
    $('#py-sub').textContent = `${a}² + ${b}² = ${total}`;
    $('#py-sum').textContent = `${areas.a} + ${areas.b} = ${total}`;
    $('#py-root').textContent = `c = √${total} ${c===lengths.c ? '=' : '≈'} ${lengths.c}`;
  }
  function preset(factor) {
    horizontal.value = 3*factor;
    vertical.value = 4*factor;
    update();
  }
  shortcuts.forEach(button=>button.onclick=()=>preset(Number(button.dataset.factor)));
  $('#py-reset').onclick = ()=>preset(1);
  horizontal.oninput = vertical.oninput = update;
  preset(1);
}
