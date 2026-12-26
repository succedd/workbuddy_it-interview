'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {compare,split,intraline,unifiedPatch,MAX_LINES,MAX_CHARS}=require('../js/local-diff');
test('line model preserves blank lines, final newline, indentation; normalizes CRLF and CR',()=>{
  assert.deepEqual(split(''),[]);assert.deepEqual(split('\n\r\n'),[{text:'',eol:true},{text:'',eol:true}]);
  assert.equal(compare('a\r\nb\r','a\nb\n').groups.length,0);assert.equal(compare('x','x\n').modified,1);
  assert.equal(compare('  child: 1\n','child: 1\n').modified,1);
  assert.equal(compare('  child: 1\n','child:\t1 \n',true).groups.length,0);
  assert.equal(compare('item','item\n',true).modified,1);
});
test('empty↔nonempty, pure add/delete/replacement, gap, duplicate',()=>{
  assert.equal(compare('','a\nb\n').added,2);assert.equal(compare('a\nb\n','').removed,2);
  const m=compare('1\n2\n3\n4\n5\n','1\nA\n3\nB\n5\n6\n');
  assert.deepEqual([m.modified,m.added,m.removed,m.groups.length],[2,1,0,3]);
  assert.equal(compare('a\na\nb\n','a\nb\n').removed,1);
});
test('precise intra-line spans handle independent edits, emoji, no character loss',()=>{
  const p=intraline('key=😀X8/80','key=😀Y8/90');
  assert.deepEqual(p[0].filter(i=>i.changed).map(i=>i.text),['X','8']);
  assert.equal(p[0].map(i=>i.text).join(''),'key=😀X8/80');assert.equal(p[1].map(i=>i.text).join(''),'key=😀Y8/90');
  assert.deepEqual(intraline('abc','abcd')[1],[{text:'abc',changed:false},{text:'d',changed:true}]);
});
test('LF-normalized unified patch incl. actual EOF markers, empty sides and context gaps',()=>{
  assert.equal(unifiedPatch('x\r\n','x\n'),'');assert.equal(unifiedPatch('','x'),'--- a/config\n+++ b/config\n@@ -0,0 +1,1 @@\n+x\n\\ No newline at end of file\n');
  assert.match(unifiedPatch('one','one\n'),/-one\n\\ No newline at end of file\n\+one\n/);
  const base=Array.from({length:50},(_,i)=>'row'+i+'\n'),edit=[...base];edit[8]='eight\n';edit[30]='thirty\n';
  assert.equal(unifiedPatch(base.join(''),edit.join('')).split('\n@@ ').length,3);
});
test('bounds reject NUL / too long / too many lines; exact max accepted',()=>{
  assert.throws(()=>split('a\0b'),/空字节/);assert.throws(()=>split('a'.repeat(MAX_CHARS+1)),/字符/);
  assert.throws(()=>split('\n'.repeat(MAX_LINES+1)),/15,000/);assert.throws(()=>split('\n'.repeat(MAX_LINES)+'x'),/15,000/);
  assert.equal(split('\n'.repeat(MAX_LINES)).length,MAX_LINES);
});
function verify(a,b,ignore=false){
  const r=compare(a,b,ignore),rebuilt=[[],[]],idx=[-1,-1];
  for(const op of r.ops){
    for(const [s,k,data] of [[0,'i',r.left],[1,'j',r.right]]) if(op[k]!==undefined){
      assert.equal(op[k],++idx[s]);const e=data[op[k]];rebuilt[s].push(e.text+(e.eol?'\n':''));}
    if(op.k==='=')assert.deepEqual(r.left[op.i],r.right[op.j]);
  }
  assert.equal(rebuilt[0].join(''),a);assert.equal(rebuilt[1].join(''),b);
  assert.equal(r.same+r.modified+r.removed,r.left.length);assert.equal(r.same+r.modified+r.added,r.right.length);
  return r;
}
test('650 seeded duplicate-heavy random cases reconstruct both texts',()=>{
  let rand=80513;const next=(n)=>((rand=(rand*48271)%2147483647)%n);
  for(let k=0;k<650;k++){
    const make=()=>Array.from({length:next(35)},()=>['a','b','','𝕔','<>',' a'][next(6)]+'\n').join('').slice(0,next(2)?-1:undefined);
    const a=make(),b=make();verify(a,b);
  }
});
test('15K lines: anchored sparse edit + duplicate pathological case; full material retained',()=>{
  const a=Array.from({length:15000},(_,i)=>'service_'+i+'\n'),b=[...a];for(let i=0;i<15000;i+=302)b[i]='rev'+i+'\n';
  let start=performance.now();const r=verify(a.join(''),b.join(''));assert.equal(r.modified,50);assert.equal(r.coarse,false);
  console.log('sparse 15k incl. invariant checks:',Math.round(performance.now()-start),'ms');
  start=performance.now();const c=verify('A\nB\n'.repeat(7500),'B\nA\n'.repeat(7500));assert.equal(c.coarse,false);assert.deepEqual([c.added,c.removed,c.same],[1,1,14999]);
  const whole=verify('A\nB\n'.repeat(7500),'C\nD\n'.repeat(7500));assert.equal(whole.coarse,true);
  console.log('repeated 15k incl. invariant checks:',Math.round(performance.now()-start),'ms');
});
