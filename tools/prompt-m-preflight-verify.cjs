// Exact read-only candidate seal check, for this one QA branch only.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),manifest=path.resolve(process.argv[3]||path.join(__dirname,'prompt-m-preflight-manifest.json')),m=JSON.parse(fs.readFileSync(manifest,'utf8'));
assert.equal(m.release,'20261227m');assert.equal(m.previous,'20261227l');assert.equal(m.baseCommit,'cd6f1fb296bf050ec7f598b4bf4b08f410cef842');assert.equal(m.count,60);assert.equal(m.added,22);assert.equal(m.modified,38);assert.equal(m.deleted,0);assert.equal(m.bankVersion,132);assert.equal(m.bankCount,2290);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),git=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const seen=new Set();
for(const e of m.entries){
 assert.ok(e.path&&!e.path.startsWith('/')&&!e.path.includes('\\')&&!e.path.split('/').includes('..')&&!/local-backup|(^|\/)dist_stale(\/|$)|(^|\/)\.env|private[-_].*jwk|(^|\/)\.git(\/|$)/i.test(e.path));
 assert.ok(!seen.has(e.path));seen.add(e.path);
 const p=path.join(root,e.path);const f=fs.lstatSync(p);assert.ok(f.isFile()&&!f.isSymbolicLink(),e.path);
 const b=fs.readFileSync(p);assert.equal(b.length,e.bytes,e.path);assert.equal(git(b),e.sha,e.path);assert.equal(sha(b),e.sha256,e.path);
}
assert.equal(seen.size,m.count);assert.equal(m.entries.reduce((n,e)=>n+e.bytes,0),m.bytes);
assert.ok(!fs.existsSync(path.join(root,'data/local-backup.json'))&&!fs.existsSync(path.join(root,'dist_stale')));
const bank=fs.readFileSync(path.join(root,'data/published.json'));assert.equal(sha(bank),m.bankSha256);assert.equal(sha(bank),'1c9890a5b1d679b2c0ed303d238abda756c97aeb4c08d214e6ea67d8fb264441');assert.equal(JSON.parse(bank).questions.length,2290);
const key=JSON.parse(fs.readFileSync(path.join(root,'tools/ai-result-public-jwk.json'),'utf8'));assert.deepEqual(Object.keys(key).sort(),['crv','kty','x','y']);
console.log('PROMPT_M_EXACT_SOURCE_SEAL_PASS',m.count,m.bytes);
