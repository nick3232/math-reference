import test from 'node:test';
import assert from 'node:assert/strict';
import { balance } from '../assets/solving-model.js';

test('original, reduced and solved equations',()=>{
  for (const [a,b,x,original,reduced] of [
    [2,3,3,'2x + 3 = 9','2x = 6'],
    [1,1,1,'x + 1 = 2','x = 1'],
    [1,5,5,'x + 5 = 10','x = 5'],
    [2,1,4,'2x + 1 = 9','2x = 8'],
    [3,2,4,'3x + 2 = 14','3x = 12'],
    [4,5,1,'4x + 5 = 9','4x = 4'],
    [4,5,5,'4x + 5 = 25','4x = 20']
  ]) {
    const equation = step=>{
      const {left,right} = balance(a,b,x,step);
      return left+' = '+right;
    };
    assert.equal(equation(1),original);
    assert.equal(equation(2),reduced);
    assert.equal(equation(a===1?2:3),'x = '+x);
  }
});

test('all 100 balances preserve equality and verify the original expression',()=>{
  for(let a=1;a<=4;a++) for(let b=1;b<=5;b++) for(let x=1;x<=5;x++){
    const start=balance(a,b,x,1), reduced=balance(a,b,x,2);
    assert.equal(start.steps,a===1?2:3);
    assert.equal(start.right-reduced.right,b);
    assert.equal(start.units-reduced.units,b);
    assert.equal(start.operation,'Subtract '+b);
    if(a>1) assert.equal(reduced.operation,'Divide by '+a);
    for(let step=1;step<=start.steps;step++){
      const state=balance(a,b,x,step);
      assert.equal(state.unknowns*x+state.units,state.right);
      assert.ok(Number.isInteger(state.right) && state.right>0 && state.right<=25);
      if(step<start.steps) assert.equal(state.verification,'');
      else {
        assert.equal(state.operation,'Solve again');
        assert.equal(state.verification,(a===1?x:a+'('+x+')')+' + '+b+' = '+start.right);
      }
    }
  }
});
