import { areaModel } from './factoring-model.js';

export const factoringConcept = {
  id:'expanding-factoring', title:'Expanding & Factoring', category:'Functions',
  intro:'See how four areas add up to one product.',
  description:'Use a rectangle area model to expand a binomial product and factor a quadratic.',
  keywords:'factorization algebra distributive property perfect square',
  equation:'(x + a)(x + b) = x² + (a + b)x + ab',
  what:`Expanding rewrites a product as a sum using the distributive property. Split the rectangle into columns of widths x and a, then split each column into rows of heights x and b.</p>
    <p class="equation">(x + a)(x + b)<br>= x(x + b) + a(x + b)<br>= x² + bx + ax + ab<br>= x² + (a + b)x + ab</p>
    <p>The teal square contributes x². The purple rectangle on the right contributes ax and the one below the square contributes bx. The amber corner contributes ab. The four pieces cover the whole rectangle exactly.</p>
    <h2>Combining like terms</h2><p>Both purple terms contain x to the first power, so ax + bx = (a + b)x. Their dimensions and areas can differ. It is the shared factor x that lets us add the coefficients.</p>
    <h2>Factoring reverses expansion</h2><p>For a monic quadratic x² + px + q, look for two numbers a and b with a + b = p and ab = q. The sum gives the combined purple coefficient and the product gives the amber area. Then x² + px + q = (x + a)(x + b).</p>
    <h2>Worked example</h2><p>For x² + 5x + 6, the numbers 2 and 3 add to 5 and multiply to 6. So x² + 5x + 6 = (x + 2)(x + 3). Expand to check the reverse direction.</p>
    <p class="equation">(x + 2)(x + 3)<br>= x² + 2x + 3x + 6<br>= x² + 5x + 6</p>
    <p>At x = 4, both forms give the same area.</p>
    <p class="equation">(4 + 2)(4 + 3) = 6 × 7 = 42<br>4² + 5(4) + 6 = 16 + 20 + 6 = 42</p>
    <h2>The perfect-square identity</h2><p>When a = b, the factors are identical. Each purple rectangle has sides x and a, so each contributes ax.</p>
    <p class="equation">(x + a)(x + a) = (x + a)²<br>(x + a)² = x² + 2ax + a²</p>
    <h2>Algebraic equivalence</h2><p>Changing x changes the area, but the two forms remain equal for every x. The diagram uses positive integers for easy-to-read lengths. The identity also holds for negative and fractional values. Some quadratics cannot be factored into binomials with integer coefficients.`,
  useful:'The expanded form shows individual terms and coefficients. The factored form shows a product and helps identify roots of a quadratic by finding when either factor is zero.',
  related:'Solving Linear Equations · Pythagorean Theorem · Function Transformations · Slope & Intercept'
};

const $ = selector=>document.querySelector(selector);
const label = (x,y,value,style='')=>`<text x="${x}" y="${y}" ${style}>${value}</text>`;

function draw(svg,model,expanded) {
  const {a,b,x,width,height,total,regions,factored} = model;
  // Both views share the same drawable box and uniform coordinate scale.
  const scale = Math.min(284/width,236/height);
  const w = width*scale, h = height*scale;
  const left = 182-w/2, top = 154-h/2;
  const shapes = expanded ? regions : [{left:0,top:0,width,height,area:total,label:factored,kind:'quadratic'}];
  const cells = shapes.map(r=>{
    const rw = r.width*scale, rh = r.height*scale;
    const cx = rw/2, cy = rh/2;
    const secondary = rw>=(r.area<10 ? 62 : 70) && rh>=54;
    const stacked = !expanded && rw<144;
    const symbol = stacked
      ? label(cx,cy-23,`(x + ${a})`)+label(cx,cy,`(x + ${b})`)
      : label(cx,cy-(secondary?10:0),r.label,`style="font-size:${Math.min(20,rw*.68,rh*.68)}px"`);
    return `<g class="ef-cell ef-${r.kind}" transform="translate(${r.left*scale} ${r.top*scale})">
      <rect width="${rw}" height="${rh}" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="1.5"/>
      ${symbol}${secondary?label(cx,cy+(stacked?26:15),'Area = '+r.area,'class="ef-value"'):''}</g>`;
  }).join('');

  function dimensions(length,constant,vertical) {
    const parts = expanded ? [[0,x*scale,'x'],[x*scale,length,constant]] : [[0,length,'x + '+constant]];
    return parts.map(([start,end,value])=>{
      const mid=(start+end)/2;
      const path=vertical ? `M-5 ${start}h-5V${end}h5` : `M${start} -5v-5H${end}v5`;
      const caption=vertical ? label(-24,mid,value,expanded ? '' : `transform="rotate(-90 -24 ${mid})"`) : label(mid,-23,value);
      return `<path stroke="var(--muted)" fill="none" d="${path}"/>${caption}`;
    }).join('');
  }
  svg.innerHTML = `<g transform="translate(${left} ${top})">${dimensions(w,a,false)}${dimensions(h,b,true)}<g id="ef-rectangle">${cells}</g></g>`;
  svg.setAttribute('aria-label',`${width} by ${height} rectangle, area ${total}. `+
    (expanded ? regions.map(r=>r.label+' has area '+r.area).join(', ') : factored));
}

export function initFactoring({slider}) {
  const workspace = $('.workspace'), svg = $('.plot'), controls = $('#controls');
  workspace.classList.add('ef');
  $('.viz-heading').remove();
  const forms = $('.equation-row');
  forms.innerHTML = `<div>Factored form<output class="equation" id="ef-product"></output></div>
    <strong>=</strong><div>Expanded form<output class="equation" id="ef-sum"></output></div>`;
  workspace.prepend(forms);
  svg.setAttribute('viewBox','0 0 340 284');
  svg.insertAdjacentHTML('beforebegin',`<div class="ef-modes" role="group" aria-label="Area view">
    <button id="ef-expanded">Expanded Area</button><button id="ef-factored">Factored Area</button></div>`);
  svg.insertAdjacentHTML('afterend','<output id="ef-total"></output>');
  controls.innerHTML = `<div class="controls">
    ${slider('ef-a','First constant (a)',1,5,1,2,'')}
    ${slider('ef-b','Second constant (b)',1,5,1,3,'')}
    ${slider('ef-x','Value of x',1,6,1,4,'')}</div>
    <section class="ef-combine"><h2>Combining the Areas</h2>
      <div>Sum of individual areas</div><div class="ef-bar" id="ef-parts"></div>
      <strong>=</strong><div class="ef-bar ef-quadratic" id="ef-whole"></div>
      <div>Area of complete rectangle</div>
      <p id="ef-square">Both factors are identical. The rectangle is a square, illustrating the perfect-square identity.</p>
    </section><div class="network-tools"><button id="ef-reset">Reset</button></div>`;
  const inputs = Array.from(controls.querySelectorAll('input'));
  const expandedButton = $('#ef-expanded'), factoredButton = $('#ef-factored');
  let expanded = true;
  function update(){
    const model = areaModel(...inputs.map(el=>el.valueAsNumber));
    inputs.forEach(el=>$('#'+el.id+'-value').value=el.value);
    $('#ef-product').value = model.factored;
    $('#ef-sum').value = model.expanded;
    expandedButton.setAttribute('aria-pressed',expanded);
    factoredButton.setAttribute('aria-pressed',!expanded);
    draw(svg,model,expanded);
    $('#ef-total').value = `Total area = ${model.total} square units`;
    $('#ef-parts').innerHTML = model.regions.map(r=>
      `<span class="ef-${r.kind}" style="flex:${r.area}" aria-label="${r.label} has area ${r.area}"><b>${r.area}</b></span>`).join('');
    $('#ef-whole').textContent = model.total;
    $('#ef-square').hidden = model.a!==model.b;
  }
  inputs.forEach(el=>el.oninput=update);
  expandedButton.onclick=()=>{expanded=true;update();};
  factoredButton.onclick=()=>{expanded=false;update();};
  $('#ef-reset').onclick=()=>{
    inputs.forEach(el=>el.value=el.defaultValue);
    expanded=true;
    update();
  };
  update();
}
