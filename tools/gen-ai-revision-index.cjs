/* Called AFTER existing public-quality gate and split-published; input public-only. */
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const C=require("../js/ai-revision-common.js");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex"),dig=v=>sha(C.canonical(v));
function generate(root,out,release,keyFile){
 const read=p=>fs.readFileSync(path.join(root,p));
 const bankBytes=read("data/published.json"),receiptBytes=read("tools/public-quality-receipt.json"),manifestBytes=read("data/manifest.json");
 const bank=JSON.parse(bankBytes),receipt=JSON.parse(receiptBytes),manifest=JSON.parse(manifestBytes),version=JSON.parse(read("data/version.json"));
 if(bank.version!==manifest.version||bank.publishedAt!==manifest.publishedAt||bank.version!==version.version||bank.publishedAt!==version.publishedAt||bank.version!==receipt.minPublicVersion||bank.publishedAt!==receipt.minPublishedAt)throw Error("public bank version mismatch");
 if(receipt.schemaVersion===2){
  if(dig(bank)!==receipt.approvedBankSha256||manifest.qualityRelease!==receipt.releaseVersion||!/^20[0-9]{6}[a-z]$/.test(receipt.releaseVersion||"")||receipt.releaseVersion>release)throw Error("approved bank/receipt mismatch");
 }else if(receipt.schemaVersion!==1||release!=="20261227k"||sha(bankBytes)!=="27dd9c54cbb2dda8676765a7861b00ec212804a02974c28675b864f3b6c15b57"||sha(receiptBytes)!=="5ffe166b307a111c1ea86363e0d5e7ad0b80a95b0e87e4c248fde9ae0284ba68")throw Error("unapproved legacy migration");
 const p={release,version:bank.version,at:bank.publishedAt,bankSha:sha(bankBytes),receiptSha:sha(receiptBytes),manifestSha:sha(manifestBytes)};
 if(!/^20[0-9]{6}[a-z]$/.test(release||""))throw Error("invalid release");
 const sourceRelease=JSON.parse(read("release-info.json")).version;
 if(sourceRelease!==release)throw Error("actual release-info version mismatch");
 const cats=new Map(bank.categories.map(x=>[x.id,x.name])), rows=Array.from({length:9},()=>({})),ids=new Set(),meta=new Map(manifest.questions.map(q=>[q.id,q]));
 const withdrawn=bank.withdrawnQuestions??{},withdrawnSeen=new Set();
 if(!withdrawn||typeof withdrawn!=="object"||Array.isArray(withdrawn))throw Error("invalid withdrawn question map");
 if(manifest.withdrawnQuestions!==undefined&&!C.equal(manifest.withdrawnQuestions,withdrawn))throw Error("withdrawn metadata differs");
 for(const raw of bank.questions){
  if(!Number.isSafeInteger(raw.id)||raw.id<1||ids.has(raw.id)||!meta.has(raw.id)||meta.get(raw.id).title!==raw.title||meta.get(raw.id).createdAt!==raw.createdAt||!cats.has(raw.categoryId))throw Error("bank id/catalogue mismatch");
  ids.add(raw.id);
  if(Object.hasOwn(withdrawn,String(raw.id))){
   const w=withdrawn[raw.id];
   if(!w||w.createdAt!==raw.createdAt||!Number.isSafeInteger(w.withdrawnAt)||w.withdrawnAt<raw.createdAt||
      !(w.replacementId===null||Number.isSafeInteger(w.replacementId)&&w.replacementId>0&&w.replacementId!==raw.id))throw Error("invalid withdrawn identity");
   withdrawnSeen.add(String(raw.id));
   // Preserve stable ID/count; no AI-trusted question/answer digest for withdrawn row.
   rows[raw.id%9][raw.id]=["withdrawn",w.createdAt,w.withdrawnAt,w.replacementId];
   continue;
  }
  const q=C.project(raw);
  rows[q.id%9][q.id]=[dig(q),dig(C.legacy(q)),C.clip(cats.get(q.categoryId),60),q.tags.slice(0,6).map(x=>C.clip(x,30))];
 }
 if(Object.keys(withdrawn).length!==withdrawnSeen.size||Object.keys(withdrawn).some(x=>!withdrawnSeen.has(x)))throw Error("withdrawn ID absent from approved public bank");
 if(ids.size!==meta.size||ids.size!==version.count)throw Error("wrong count");
 const vdir="data/ai-revision-index/"+p.version+"-"+p.at;
 const shards=rows.map((r,i)=>{
  const rel=vdir+"/"+i+".json",body=JSON.stringify({bank:C.bankIdentity(p),bucket:i,rows:r})+"\n";
  fs.mkdirSync(path.dirname(path.join(out,rel)),{recursive:true});fs.writeFileSync(path.join(out,rel),body);
  return {bucket:i,sha:sha(body),bytes:Buffer.byteLength(body),count:Object.keys(r).length};
 });
 const {qualityRelease:ignoredManifest,...stableManifest}=manifest;
 const {releaseVersion:ignoredReceipt,...stableReceipt}=receipt;
 const pointer={schema:C.POLICY,profile:p,count:ids.size,manifestContentSha:dig(stableManifest),receiptContentSha:dig(stableReceipt),shards};
 p.contentProof=dig(C.contentDescriptor(pointer));
 if(!C.validProfile(p))throw Error("invalid profile");
 fs.mkdirSync(path.join(out,"data"),{recursive:true});
 fs.writeFileSync(path.join(out,"data/ai-revision-publication.json"),JSON.stringify(pointer)+"\n");
 let pub=null;
 if(keyFile){const jwk=JSON.parse(fs.readFileSync(keyFile,"utf8"));if(jwk.d)throw Error("never supply private key to builds");pub=C.pubJwk(jwk);}
 fs.mkdirSync(path.join(out,"js"),{recursive:true});
 fs.writeFileSync(path.join(out,"js/ai-revision-trust.js"),"/* Generated from approved release. Public verification key only. */\nglobalThis.IAITrust="+JSON.stringify({profile:p,key:pub})+";\n");
 return {pointer,rows};
}
if(require.main===module){const [root,out,release,keyFile]=process.argv.slice(2);const {pointer}=generate(root,out,release,keyFile);console.log(JSON.stringify(pointer));}
module.exports={generate,sha,dig};
