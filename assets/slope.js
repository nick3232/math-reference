import { stat } from './charts.js';
import { fmt, signed, lineModel, graphLayout } from './slope-model.js';

export const slopeConcept = {
  id:'slope-intercept', title:'Slope & Intercept', category:'Functions',
  intro:'Change the slope and starting value of a line, then choose an input to see how the two terms determine the output.',
  description:'Explore rise and run in a linear equation written in slope-intercept form.',
  equation:'y = mx + b',
  what:`Every nonvertical straight line can be written in slope-intercept form, y = mx + b. The input is x and the output is y. The slope m gives the rate of change and b gives the output at x = 0.</p>
    <h2>Understanding slope</h2><p>Slope is vertical change divided by horizontal change, m = Δy / Δx. The purple triangle always runs two units right, so its rise is 2m. Positive slopes go up, negative slopes go down and zero gives a horizontal line. With equal axis scales, a larger absolute slope means a steeper line. Vertical lines have zero run and undefined slope, so this form cannot describe them.</p>
    <h2>The y-intercept</h2><p>At x = 0, y = m(0) + b = b. The line crosses the y-axis at (0, b). Changing b moves the line up or down without changing its slope.</p>
    <h2>Two contributions</h2><p>On the number line, start at b and move by the signed change mx. Contributions with the same sign reinforce each other. Opposite signs can cancel partly or completely. For example, starting at −2 and moving +2 lands at zero.</p>
    <h2>Constant rate of change</h2><p>Between any two distinct inputs, Δy = mΔx. The slope is the same everywhere on a line. A nonlinear function’s rate can vary with x.</p>
    <h2>Comparing concepts</h2><p>This page explains the terms of a linear equation. Function Transformations explores changes in shape and position. Linear Regression fits a line to observed data.`,
  useful:'A taxi fare combines a fixed fee with a per-mile cost. The same model describes position at constant velocity, hourly earnings and conversions with an offset, such as Celsius to Fahrenheit. Linear approximations also help model more complicated relationships over small intervals.',
  related:'Solving Linear Equations · Function Transformations · Linear Regression · Derivatives · Vector Addition · Pythagorean Theorem'
};

const $ = selector=>document.querySelector(selector);
const text = (x,y,value,kind='')=>`<text x="${x}" y="${y}" class="${kind}">${value}</text>`;
const dot = (id,x,y,r,kind)=>`<circle id="${id}" cx="${x}" cy="${y}" r="${r}" class="${kind}"/>`;

function graph(svg,model) {
  const {m,b,x,y,rise,equation} = model;
  const {X,Y,scale,P,Q,B,R,H,labels} = graphLayout(model);
  const O = Y(0);
  let grid='', ticks='';
  const step = scale>=18 ? 2 : 4;
  for(let i=-24;i<=24;i++){
    if(X(i)>=30 && X(i)<=330){
      grid += `M${X(i)} 10V310`;
      if(i%step===0 && X(i)<315) ticks+=text(X(i),328,fmt(i));
    }
    if(Y(i)>=10 && Y(i)<=310){
      grid += `M30 ${Y(i)}H330`;
      if(i%step===0 && Y(i)>32 && Y(i)<308) ticks+=text(14,Y(i)+4,fmt(i));
    }
  }
  svg.setAttribute('aria-label',`${equation}. Run 2, rise ${fmt(rise)}. Intercept (0, ${fmt(b)}). Selected point (${fmt(x)}, ${fmt(y)}).`);
  svg.innerHTML = `<clipPath id="si-clip"><rect x="30" y="10" width="300" height="300"/></clipPath>
    <path d="${grid}" stroke="var(--grid)"/>
    <path d="M180 10V310 M30 ${O}H330" stroke="var(--muted)" stroke-width="1.4"/>
    ${ticks}${text(326,328,'x')}${text(14,20,'y')}
    <path class="si-slope" fill-opacity=".15" d="M180 ${B}H${R}V${H}Z"/>
    <path class="si-guide" d="M180 ${Q}H${P}V${O}"/>
    <path id="si-intercept" class="si-constant" d="M180 ${O}V${B}" stroke="currentColor" stroke-width="4"/>
    <path id="si-line" d="M30 ${B+150*m}L330 ${B-150*m}" clip-path="url(#si-clip)" stroke="var(--accent)" stroke-width="3"/>
    <path id="si-triangle" class="si-slope" d="M180 ${B}H${R}V${H}" stroke="currentColor" stroke-width="3" style="fill:none" ${m===0?'stroke-dasharray="5 4"':''}/>
    ${dot('si-origin-b',180,B,x===0?9:6,'si-constant')}
    ${dot('si-point',P,Q,5,'si-output')}
    ${labels.map(l=>text(l.x,l.y+4,l.text,'si-label si-'+l.kind)).join('')}`;
}

function numberLine(svg,{b,change,y}) {
  const range = Math.max(4,Math.ceil(Math.max(Math.abs(b),Math.abs(y))));
  const step = range<=6 ? 2 : range<=12 ? 4 : 5;
  const X = n=>170+146*n/range;
  const start = X(b), end = X(y);
  let ticks='';
  for(let i=-Math.floor(range/step)*step;i<=range;i+=step){
    ticks += `<path stroke="var(--muted)" d="M${X(i)} 155v8"/>`+text(X(i),179,fmt(i));
  }
  function segment(kind,from,to,row,label){
    const dir = Math.sign(to-from);
    const size = Math.min(8,Math.abs(to-from));
    const arrow = kind==='slope' && dir;
    return `<g class="si-${kind}">${text(24,row-13,label,'si-term')}
      <line x1="${from}" y1="${row}" x2="${to}" y2="${row}" stroke="currentColor" stroke-width="4"/>
      ${arrow ? `<path d="M${to} ${row}l${-dir*size} -6v12Z"/>` : `<circle cx="${to}" cy="${row}" r="4"/>`}</g>`;
  }
  svg.setAttribute('aria-label',`Start at ${fmt(b)}, change by ${signed(change)}, finish at ${fmt(y)}.`);
  svg.innerHTML = `<path d="M170 24V160 M18 159H322" stroke="var(--muted)" opacity=".65"/>${ticks}
    <path class="si-guide" d="M${start} 36V83 M${end} 83V159"/>
    ${segment('constant',170,start,36,'b = '+fmt(b))}
    ${segment('slope',start,end,83,'mx = '+signed(change))}
    ${segment('output',170,end,130,'y = '+fmt(y))}
    ${dot('si-end',end,159,5,'si-output')}`;
}

export function initSlope({slider}) {
  const workspace = $('.workspace'), svg = $('.plot'), controls = $('#controls');
  workspace.classList.add('si');
  $('.viz-heading').outerHTML = `<div id="si-equation" class="equation"></div>
    <div class="metrics">${stat('Slope (m)','si-rate')}${stat('Y-intercept (b)','si-base')}${stat('Output (y)','si-y')}</div>`;
  svg.setAttribute('viewBox','0 0 340 340');
  controls.innerHTML = `<div class="si-key"><span class="si-slope">Rise &amp; run</span><span class="si-constant">Intercept</span><span class="si-output">Line &amp; point</span></div>
    <div class="controls">
    ${slider('si-m','Slope (m)',-3,3,.5,1.5,'Vertical change per unit of x')}
    ${slider('si-b','Y-intercept (b)',-5,5,.5,2,'Starting value at x = 0')}
    ${slider('si-x','Selected x-coordinate',-4,4,.5,2,'Input on the line')}</div>
    <div class="network-tools dot-shortcuts" aria-label="Slope shortcuts" role="group">
    ${[-1,0,1].map(m=>`<button data-slope="${m}">m = ${fmt(m)}</button>`).join('')}</div>`;
  const panel = $('.equation-row');
  panel.classList.add('dot-live-content');
  panel.innerHTML = `<h2>Understanding Slope</h2>
    <div class="equation">m = rise / run</div><div class="equation si-slope" id="si-ratio"></div>
    <p id="si-explain"></p>`;
  controls.append(panel);
  controls.insertAdjacentHTML('beforeend',`<section class="si-build"><h2>Building the Equation</h2>
    <div class="metrics">${stat('Starting value','si-start')}${stat('Change','si-change')}${stat('Final value','si-final')}</div>
    <svg id="si-number" role="img" viewBox="0 0 340 188"></svg>
    <div class="si-calc"><div class="equation">y = mx + b</div><div class="equation" id="si-sub"></div>
    <div class="equation si-output" id="si-result"></div>
    <p>The intercept establishes the starting value. The slope multiplied by x determines how far the output moves from that starting value.</p></div></section>
    <div class="network-tools"><button id="si-reset">Reset</button></div>`);
  const inputs = ['m','b','x'].map(key=>$('#si-'+key));
  const buttons = controls.querySelectorAll('[data-slope]');
  function update(){
    const model = lineModel(...inputs.map(el=>el.valueAsNumber));
    const {m,b,y,rise,change,equation,substitution,result} = model;
    inputs.forEach(el=>$('#'+el.id+'-value').value=fmt(el.valueAsNumber));
    buttons.forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.slope)===m));
    $('#si-equation').textContent=equation;
    $('#si-rate').value=fmt(m);
    $('#si-base').value=$('#si-start').value=fmt(b);
    $('#si-y').value=$('#si-final').value=fmt(y);
    $('#si-change').value=signed(change);
    $('#si-ratio').textContent=`m = ${fmt(rise)} / 2 = ${fmt(m)}`;
    $('#si-explain').textContent=m===0 ? 'The line is horizontal. The output does not change as x increases.'
      : `For every unit increase in x, y ${m>0?'increases':'decreases'} by ${Math.abs(m)}.`;
    $('#si-sub').textContent=substitution;
    $('#si-result').textContent=result;
    graph(svg,model);
    numberLine($('#si-number'),model);
  }
  inputs.forEach(el=>el.oninput=update);
  buttons.forEach(el=>el.onclick=()=>{inputs[0].value=el.dataset.slope;update();});
  $('#si-reset').onclick=()=>{inputs.forEach(el=>el.value=el.defaultValue);update();};
  update();
}
