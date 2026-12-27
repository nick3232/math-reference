export function areaModel(a,b,x) {
  const width = x+a, height = x+b;
  const term = n => n===1 ? 'x' : n+'x';
  const regions = [
    {left:0, top:0, width:x, height:x, label:'x²', kind:'quadratic'},
    {left:x, top:0, width:a, height:x, label:term(a), kind:'linear'},
    {left:0, top:x, width:x, height:b, label:term(b), kind:'linear'},
    {left:x, top:x, width:a, height:b, label:String(a*b), kind:'constant'}
  ].map(r=>({...r, area:r.width*r.height}));
  return {
    a,b,x,width,height,regions,total:width*height,
    factored:`(x + ${a})(x + ${b})`,
    expanded:`x² + ${a+b}x + ${a*b}`
  };
}
