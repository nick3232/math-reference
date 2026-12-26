import test from 'node:test';
import assert from 'node:assert/strict';
import { levels, exact, exponent, treeLabel, searchTime } from '../assets/explosion-model.js';

test('every selection preserves the first five decisions, milestones and final count', () => {
  for (let b=2; b<=5; b++) {
    let count=1n;
    for (let d=1; d<=20; d++) {
      count *= BigInt(b);
      const rows = levels(b,d);
      assert.ok(rows.length <= 9);
      const expected = Array.from({length:d+1},(_,k)=>k).filter(k=>k<=5 || k%5===0 || k===d);
      assert.deepEqual(rows.map(row=>row.k),expected);
      assert.equal(rows.at(-1).count,count);
    }
  }
});

test('compact labels leave the exact integer available', () => {
  assert.equal(exact(5n**20n),'95,367,431,640,625');
  assert.equal(exponent(20),'²⁰');
  assert.equal(treeLabel(4n**15n),'1,073,741,824');
  assert.equal(treeLabel(4n**20n),'1.10 × 10¹²');
  assert.equal(treeLabel(5n**20n),'9.54 × 10¹³');
});

test('one million checks per second with automatic units', () => {
  for (const [b,d,time] of [
    [2,3,'8 microseconds'],[2,10,'1.02 milliseconds'],[3,10,'59.05 milliseconds'],
    [4,10,'1.05 seconds'],[4,15,'17.9 minutes'],[4,16,'1.19 hours'],
    [4,20,'12.73 days'],[5,20,'3.02 years']
  ]) assert.equal(searchTime(BigInt(b)**BigInt(d)),time);
  assert.equal(searchTime(31557600000000n),'1 year');
});
