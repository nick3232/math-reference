import test from 'node:test';
import assert from 'node:assert/strict';
import {areaModel} from '../assets/factoring-model.js';

test('worked example, squares, asymmetric rectangles and extremes',()=>{
  for(const [a,b,x,expanded,areas,total] of [
    [2,3,4,'x² + 5x + 6',[16,8,12,6],42],
    [1,1,1,'x² + 2x + 1',[1,1,1,1],4],
    [3,3,4,'x² + 6x + 9',[16,12,12,9],49],
    [1,5,1,'x² + 6x + 5',[1,1,5,5],12],
    [5,1,1,'x² + 6x + 5',[1,5,1,5],12],
    [1,1,6,'x² + 2x + 1',[36,6,6,1],49],
    [5,5,6,'x² + 10x + 25',[36,30,30,25],121]
  ]){
    const model=areaModel(a,b,x);
    assert.equal(model.expanded,expanded);
    assert.deepEqual(model.regions.map(r=>r.area),areas);
    assert.equal(model.total,total);
  }
});

test('all 150 configurations partition the full product exactly once',()=>{
  for(let a=1;a<=5;a++) for(let b=1;b<=5;b++) for(let x=1;x<=6;x++){
    const {regions,total,factored,expanded}=areaModel(a,b,x);
    assert.equal(factored,`(x + ${a})(x + ${b})`);
    assert.equal(expanded,`x² + ${a+b}x + ${a*b}`);
    assert.equal(total,(x+a)*(x+b));
    assert.equal(total,x*x+a*x+b*x+a*b);
    assert.equal(total,regions.reduce((sum,r)=>sum+r.area,0));
    for(let i=0;i<x+a;i++) for(let j=0;j<x+b;j++){
      const hits=regions.filter(r=>i>=r.left && i<r.left+r.width && j>=r.top && j<r.top+r.height);
      assert.equal(hits.length,1);
      assert.equal(hits[0],regions[Number(i>=x)+2*Number(j>=x)]);
    }
  }
});
