import test from 'node:test';
import assert from 'node:assert/strict';
import {graphLayout,lineModel} from '../assets/slope-model.js';

test('rise, signed change and output',()=>{
  for(const [m,b,x,rise,change,y] of [
    [1.5,2,2,3,3,5],[1,1,4,2,4,5],[.5,2,3,1,1.5,3.5],[0,3,4,0,0,3],
    [-2,1,3,-4,-6,-5],[1,-2,2,2,2,0],[-1,2,-3,-2,3,5],[2,3,0,4,0,3],
    [3,5,4,6,12,17],[-3,-5,4,-6,-12,-17],[3,-5,-4,6,-12,-17],[0,0,0,0,0,0]
  ]){
    const model=lineModel(m,b,x);
    assert.deepEqual([model.rise,model.change,model.y],[rise,change,y]);
  }
});

test('simplified equations and signed substitutions',()=>{
  for(const [m,b,expected] of [[1.5,2,'1.5x + 2'],[2,3,'2x + 3'],[-2,3,'−2x + 3'],
    [1,-2,'x − 2'],[-1,0,'−x'],[0,3,'3'],[0,0,'0']]){
    assert.equal(lineModel(m,b,2).equation,'y = '+expected);
  }
  assert.equal(lineModel(-1,2,-3).substitution,'y = −1(−3) + 2');
  assert.equal(lineModel(1,-2,2).result,'y = 2 − 2 = 0');
});

test('equal graph scales, bounded geometry and separate label boxes for all 4641 states',()=>{
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
  for(let m=-3;m<=3;m+=.5) for(let b=-5;b<=5;b+=.5) for(let x=-4;x<=4;x+=.5){
    const {X,Y,P,Q,B,R,H,scale,labels}=graphLayout(lineModel(m,b,x));
    near(X(1)-X(0),Y(0)-Y(1));
    near((R-X(0))/scale,2);
    near((B-H)/scale,2*m);
    near((B-Q)/scale,m*x);
    near((P-X(0))/scale,x);
    near((Y(0)-B)/scale,b);
    for(const v of [Y(0),B,Q,H]) assert.ok(v>=39 && v<=281);
    assert.ok(P>=60 && P<=300);
    const point = labels.at(-1);
    assert.ok(Math.hypot(Math.max(0,Math.abs(point.x-P)-point.w/2),point.y-Q)<=43);
    for(const [i,a] of labels.entries()){
      assert.ok(a.x-a.w/2>=30 && a.x+a.w/2<=330 && a.y>=21 && a.y<=299);
      for(const other of labels.slice(0,i)){
        assert.ok(Math.abs(a.x-other.x)>=(a.w+other.w)/2 || Math.abs(a.y-other.y)>=22);
      }
    }
  }
});
