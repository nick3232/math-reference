import { balance } from './solving-model.js';

export const solvingConcept = {
  id:'solving-linear-equations', title:'Solving Linear Equations', category:'Functions',
  intro:'Keep the scale balanced as you isolate x.',
  description:'Use a balance scale and inverse operations to isolate an unknown and preserve equality in algebra.',
  equation:'ax + b = c',
  what:`An equation says that two expressions have equal values. Think of the equal sign as the level beam of the scale. Both sides have the same value, even when they look different.</p>
    <h2>What does it mean to solve an equation?</h2><p>Solving means finding the values of an unknown that make the equation true. Here we isolate x so that one purple block stands alone. Each amber block represents one unit.</p>
    <h2>Preserving equality</h2><p>Removing the same number of units from both sides keeps the beam level. If A = B, then A − k = B − k. Dividing both sides into equal groups also preserves equality, so A / k = B / k when k ≠ 0. Adding the same quantity or multiplying both sides by the same nonzero number also gives an equivalent equation.</p>
    <h2>Inverse operations</h2><p>In ax + b = c, subtracting b reverses addition and leaves ax = c − b. Dividing by a reverses multiplication and leaves x = (c − b) / a. The coefficient a must be nonzero. When a = 1, subtraction already leaves one x.</p>
    <h2>Worked example</h2><p>Start with 2x + 3 = 9. Remove three units from each side to get 2x = 6. Split each side into two equal groups. One purple block equals three units, so x = 3. Substitute to check that 2(3) + 3 = 9.</p>
    <h2>Beyond the scale</h2><p>Positive integers let us use whole blocks. Linear equations can also have negative coefficients or constants, fractions, variables on both sides, and negative or fractional solutions. The same principles of preserving equality and isolating the unknown still apply.`,
  useful:'If two tickets and a $3 booking fee cost $9, subtract the fee and divide by two to find the price of one ticket.',
  related:'Expanding & Factoring · Slope & Intercept · Function Transformations · Linear Regression · Pythagorean Theorem'
};

const $ = selector=>document.querySelector(selector);

// Center each row independently, stacking from the platform upward.
function blocks(center, count, symbol, base=116) {
  return Array.from({length:count},(_,i)=>{
    const row = Math.floor(i/5);
    const columns = Math.min(count-row*5,5);
    const x = center + (i%5-(columns-1)/2)*24;
    const y = base-11-row*23;
    return `<g class="solve-${symbol==='x'?'unknown':'unit'}" transform="translate(${x} ${y})">
      <rect x="-11" y="-10.5" width="22" height="21" rx="4"/>
      <text y="5">${symbol}</text></g>`;
  }).join('');
}

export function initSolving({slider}) {
  const card = $('.workspace'), controls = $('#controls'), svg = $('.plot');
  card.classList.add('solve-card');
  $('.viz-heading').remove();
  const equation = $('.equation-row');
  equation.innerHTML = '<output class="equation" id="solve-equation" aria-live="polite"></output>';
  card.prepend(equation);
  svg.setAttribute('viewBox','0 0 340 190');
  svg.innerHTML = `<g class="solve-frame" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M13 119H141 M199 119H327" stroke-width="6"/>
    <path d="M77 122V143 M263 122V143" stroke-width="5"/>
    <path id="solve-beam" d="M77 143H263" stroke-width="6"/>
    <path d="M151 179L170 143L189 179Z" fill="var(--grid)" stroke-width="3"/>
    <path d="M141 180H199" stroke-width="6"/>
    <circle cx="170" cy="143" r="12" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
    <path d="M165 141H175 M165 145H175" stroke="var(--accent)" stroke-width="2.5"/></g>
    <g id="solve-left"></g><g id="solve-right"></g>
    <text id="solve-left-label" x="77" y="174"></text>
    <text id="solve-right-label" x="263" y="174"></text>`;
  card.insertAdjacentHTML('beforeend',`<div id="solve-step"></div>
    <div class="solve-actions"><button id="solve-back">Back</button><button id="solve-next"></button></div>
    <div id="solve-message" aria-live="polite"></div>`);
  card.after(controls);
  controls.className='workspace solve-builder';
  controls.setAttribute('role','region');
  controls.setAttribute('aria-labelledby','solve-title');
  controls.innerHTML = `<h2 id="solve-title">Construct an Equation</h2>
    <p>Choose a, b and x. The right side is calculated using <span class="equation">c = ax + b</span>.</p>
    <div class="controls">
      ${slider('solve-a','Coefficient (a)',1,4,1,2,'Number of x blocks')}
      ${slider('solve-b','Constant (b)',1,5,1,3,'Units added on the left')}
      ${slider('solve-x','Underlying value of x',1,5,1,3,'Value of each x block')}
    </div><div class="network-tools"><button id="solve-reset">Reset</button></div>`;

  const inputs = Array.from(controls.querySelectorAll('input'));
  let step = 1;
  function render(nextStep) {
    step = nextStep;
    const [a,b,x] = inputs.map(input=>input.valueAsNumber);
    const state = balance(a,b,x,step);
    const {left,right,unknowns,units,steps,operation,verification} = state;
    inputs.forEach(input=>$('#'+input.id+'-value').value=input.value);
    $('#solve-equation').value = left+' = '+right;
    $('#solve-left').innerHTML = blocks(77,unknowns,'x')+blocks(77,units,'1',93);
    $('#solve-right').innerHTML = blocks(263,right,'1');
    $('#solve-left-label').textContent = left;
    $('#solve-right-label').textContent = right;
    svg.setAttribute('aria-label',`Balanced scale. Left: ${left}. Right: ${right} units.`);
    $('#solve-step').textContent = `Step ${step} of ${steps}`;
    $('#solve-back').disabled = step===1;
    $('#solve-next').textContent = operation;
    $('#solve-next').onclick = ()=>render(step===steps ? 1 : step+1);
    $('#solve-message').innerHTML = verification
      ? `<strong>Solution verified</strong> <span class="equation">${verification}</span>`
      : step===1 ? 'Remove the same quantity from both sides.'
      : `Divide both sides into ${a} equal groups to isolate x.`;
  }
  $('#solve-back').onclick = ()=>render(step-1);
  inputs.forEach(input=>input.oninput=()=>render(1));
  $('#solve-reset').onclick = ()=>{
    inputs.forEach(input=>input.value=input.defaultValue);
    render(1);
  };
  render(1);
}
