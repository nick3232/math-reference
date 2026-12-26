import { levels, exact, exponent, treeLabel, searchTime } from './explosion-model.js';

export const explosionConcept = {
  id:'combinatorial-explosion', title:'Combinatorial Explosion', category:'Probability & Statistics',
  intro:'Follow a branching tree to see how a few choices at each step can produce trillions of possible sequences.',
  description:'Count ordered sequences and explore how branching decisions affect exhaustive search time.',
  equation:'N = bᵈ',
  what:`Combinatorial explosion occurs when a small increase in the size of a problem produces a huge increase in the number of possible arrangements, sequences or configurations.</p>
    <h2>The multiplication principle</h2><p>With b choices at each of d decisions, there are N = bᵈ ordered sequences. Every choice stays available, so repeats are allowed. Choose A or B three times and the eight final dots in the default tree stand for AAA, AAB, ABA, ABB, BAA, BAB, BBA and BBB.</p>
    <h2>Reading the tree</h2><p>Start with one empty sequence. Each dot branches into b new sequences, so every decision multiplies the count by b. Striped bands summarize crowded levels. The stripes suggest growth without counting individual sequences. Vertical ellipses mark decisions skipped in the drawing.</p>
    <h2>Why exhaustive search gets difficult</h2><p>Five choices at each of twenty decisions give more than 95 trillion sequences. Even at a million checks per second, testing them all would take about three years. Actual speeds depend on the hardware, the algorithm and the work needed to evaluate each outcome. Efficient algorithms can sometimes rule out whole branches at once.</p>
    <h2>Other counting problems</h2><p>Order matters here, so AAB and ABA count separately. Combinations ignore order. Permutations count arrangements, often without repetition. In other problems the available choices can change from step to step.`,
  useful:'In computer science, algorithm designers and AI researchers use search trees to compare game strategies. Similar searches help optimize schedules, allocate resources, compare engineering designs and analyze financial scenarios.',
  related:'Exponential Growth & Decay · Graph Theory · Shortest Path · Probability & Coin Flips · Binomial Distribution'
};

const $ = selector => document.querySelector(selector);
const limit = 32n;

function draw(svg, rows, b) {
  const width = svg.clientWidth;
  // Reserve a wider column only when a count needs more than five characters.
  const span = width - (rows.at(-1).count < 10000n ? 80 : 126);
  const x = (i,n) => 12 + span * (i+.5) / n;
  const edges = [], marks = [];
  const step = 48;
  svg.setAttribute('viewBox', `0 0 ${width} ${step*rows.length}`);
  svg.style.height = step*rows.length+'px';

  rows.forEach(({k,count}, index) => {
    const y = step*(index+.5), prev = rows[index-1];
    const gap = prev && k > prev.k+1;
    const final = index === rows.length-1;
    const color = final ? 'var(--accent)' : 'var(--ce-node)';
    let shape = '';
    if (gap) {
      marks.push(`<text class="ce-gap" x="${x(0,1)}" y="${y-step/2+6}">⋮</text>`);
    }
    if (count <= limit) {
      const n = Number(count);
      const radius = Math.min(6, span/n*.36);
      for (let i=0; i<n; i++) {
        if (prev && !gap) edges.push(`M${x(Math.floor(i/b),n/b)} ${y-step}L${x(i,n)} ${y}`);
        shape += `<circle cx="${x(i,n)}" cy="${y}" r="${radius}"/>`;
      }
    } else {
      if (!gap && prev.count <= limit) {
        const n = Number(prev.count);
        for (let i=0; i<n; i++) {
          edges.push(`M${x(i,n)} ${y-step}L${x(i,n)} ${y-8}`);
        }
      } else if (!gap) {
        edges.push(`M12 ${y-step+8}v32 M${12+span} ${y-step+8}v32 M${x(0,1)} ${y-step+8}v32`);
      }
      // A single repeated pattern keeps the DOM independent of the outcome count.
      const stripes = Math.min(span/2.5, 14 + Math.log2(Number(count))*Math.min(2.4, span/150));
      const pitch = span/stripes;
      shape = `<pattern id="ce-p${k}" patternUnits="userSpaceOnUse" width="${pitch}" height="16">
        <rect width="${pitch*.36}" height="16" fill="${color}"/></pattern>
        <rect x="12" y="${y-8}" width="${span}" height="16" rx="3" opacity=".24"/>
        <rect class="ce-band" x="12" y="${y-8}" width="${span}" height="16" rx="3" fill="url(#ce-p${k})"/>`;
    }
    marks.push(`<g data-level="${k}" fill="${color}" class="${final?'ce-final':''}">
      ${shape}<text x="${width-14}" y="${y-3}">${k?'D'+k:'Start'}</text>
      <text class="ce-count" x="${width-14}" y="${y+13}">${treeLabel(count)}</text></g>`);
  });
  svg.innerHTML = `<path d="${edges.join(' ')}" stroke="var(--muted)" opacity=".54" fill="none"/>${marks.join('')}`;
  svg.setAttribute('aria-label',rows.map(({k,count})=>`${k?'Decision '+k:'Start'}: ${exact(count)}`).join(', '));
}

export function initExplosion({slider}) {
  const workspace = $('.workspace'), svg = $('.plot'), controls = $('#controls');
  workspace.classList.add('explosion');
  workspace.insertAdjacentHTML('afterbegin',`<section class="ce-total" aria-live="polite">
    <h2>Total Possible Outcomes</h2><output id="ce-total"></output><p id="ce-settings"></p></section>`);
  $('.viz-heading').innerHTML = '<h2>Branching Possibilities</h2>';
  svg.insertAdjacentHTML('afterend','<p id="ce-caption"></p>');
  controls.innerHTML = `<div class="controls">
    ${slider('ce-b','Choices per decision',2,5,1,2,'Choices (b)')}
    ${slider('ce-d','Number of decisions',1,20,1,3,'Decisions (d)')}</div>`;
  const panel = $('.equation-row');
  panel.classList.add('dot-live-content');
  panel.innerHTML = `<h2>Live Calculation</h2><div class="equation">${explosionConcept.equation}</div>
    <div class="equation" id="ce-result"></div><p id="ce-note"></p>`;
  controls.append(panel);
  controls.insertAdjacentHTML('beforeend',`<section class="ce-time"><h2>Exhaustive Search Time</h2>
    <output id="ce-time"></output><p>At an illustrative rate of 1 million outcomes per second, examining every possible sequence once.</p>
    </section><div class="network-tools"><button id="ce-reset">Reset</button></div>`);

  const choices = $('#ce-b'), decisions = $('#ce-d');
  function update() {
    const b = choices.valueAsNumber, d = decisions.valueAsNumber;
    const rows = levels(b,d), count = rows.at(-1).count;
    $('#ce-b-value').value = b;
    $('#ce-d-value').value = d;
    $('#ce-total').value = exact(count);
    $('#ce-settings').textContent = d===1 ? b+' choices at one decision' : `${b} choices at each of ${d} decisions`;
    $('#ce-result').textContent = `${b}${exponent(d)} = ${exact(count)}`;
    $('#ce-note').textContent = `Each additional decision multiplies the possibilities by ${b}.`;
    $('#ce-time').value = searchTime(count);
    const caption = count<=limit ? 'Each dot represents one distinct sequence at that decision level.'
      : 'Individual branches are shown for up to 32 outcomes per level. Striped bands summarize larger numbers of possibilities.';
    $('#ce-caption').textContent = caption + (rows.length<d+1 ? ' Vertical ellipses indicate omitted intermediate decisions.' : '');
    draw(svg,rows,b);
  }
  choices.oninput = decisions.oninput = update;
  $('#ce-reset').onclick = () => {
    choices.value = 2;
    decisions.value = 3;
    update();
  };
  update();
  let width = svg.clientWidth;
  new ResizeObserver(() => {
    if (width !== svg.clientWidth) {
      width = svg.clientWidth;
      draw(svg,levels(choices.valueAsNumber,decisions.valueAsNumber),choices.valueAsNumber);
    }
  }).observe(svg);
}
