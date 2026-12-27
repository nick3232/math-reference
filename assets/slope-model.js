// Half-unit inputs and their quarter-unit products are exact in binary.
export const fmt = n => String(n).replace('-', '−');
export const signed = n => n > 0 ? '+' + n : fmt(n);

export function lineModel(m,b,x) {
  const rise = 2*m, change = m*x || 0, y = change+b;
  const constant = b ? (b<0 ? ' − ' : ' + ') + Math.abs(b) : '';
  const coefficient = m===1 ? '' : m===-1 ? '−' : fmt(m);
  return {
    m,b,x,rise,change,y,
    equation:'y = ' + (m ? coefficient+'x'+constant : fmt(b)),
    substitution:'y = '+fmt(m)+'('+fmt(x)+')'+constant,
    result:'y = '+fmt(change)+constant+(b ? ' = '+fmt(y) : '')
  };
}

export function graphLayout({m,b,x,y,rise}) {
  // Fit the extrema into the middle 240 units of a 300-unit square.
  // Keep the origin centered until a point leaves the default range.
  const low = Math.floor(Math.min(0,b,b+rise,y));
  const high = Math.ceil(Math.max(0,b,b+rise,y));
  const range = Math.max(10, high-low);
  const middle = Math.max(high-range/2, Math.min(0,low+range/2));
  const scale = 240/range;
  const X = v=>180+scale*v, Y = v=>160+scale*(middle-v);
  const P = X(x), Q = Y(y), B = Y(b), R = X(2), H = Y(b+rise);
  const labels = [];
  const points = [[180,B],[R,B],[R,H],[P,Q]];

  // Try nearby placements first. Reserve space for marker halos and prior labels.
  function label(text,kind,ax,ay,preferred) {
    const w = text.length*8.6+8;
    const candidates = [...preferred];
    if (kind==='output') candidates.push([ax-w/2-12,ay],[ax+w/2+12,ay]);
    for (let distance=18;distance<=280;distance+=24) {
      for (const dx of [0,w/2,-w/2]) {
        candidates.push([ax+dx,ay-distance],[ax+dx,ay+distance]);
      }
    }
    let best, cost=Infinity;
    for (const [rank,[cx,targetY]] of candidates.entries()) {
      const lx = Math.max(34+w/2,Math.min(326-w/2,cx));
      const cy = Math.max(23,Math.min(297,targetY));
      if (points.some(([u,v])=>Math.abs(u-lx)<w/2+7 && Math.abs(v-cy)<17)) continue;
      if (labels.some(l=>Math.abs(l.x-lx)<(w+l.w)/2 && Math.abs(l.y-cy)<22)) continue;
      const acrossRun = Math.abs(cy-B)<12 && lx+w/2>180 && lx-w/2<R;
      const acrossRise = Math.abs(lx-R)<w/2+2 && cy+11>Math.min(B,H) && cy-11<Math.max(B,H);
      const acrossLine = Math.abs(cy-(B-m*(lx-180)))<11+Math.abs(m)*w/2;
      const score = (acrossRun||acrossRise ? 100 : 0)+(acrossLine ? 24 : 0)+Math.abs(cx-lx)+rank*3;
      if (score<cost) {
        cost=score;
        best={text,kind,x:lx,y:cy,w};
      }
      if (!cost) break;
    }
    labels.push(best);
  }
  const sign = m<0 ? -1 : 1;
  label('Run = 2','slope',(180+R)/2,B,[[(180+R)/2,B+sign*18]]);
  label('Rise = '+fmt(rise),'slope',R,(B+H)/2,[[R+52,(B+H)/2-(m?0:18)]]);
  label('b = '+fmt(b),'constant',180,B,[[140,B-sign*17],[140,B+sign*17]]);
  label('('+fmt(x)+', '+fmt(y)+')','output',P,Q,[[P,Q-sign*19],[P,Q+sign*19],[P,Q-sign*24],[P,Q+sign*24]]);
  return {X,Y,scale,P,Q,B,R,H,labels};
}
