#!/usr/bin/env bash
set -euo pipefail
# Use only the prior already-validated public L candidate and a fresh local Git.
# No outside remote, production token, or production secret is supplied.
base="$PWD"; work="$(mktemp -d "$RUNNER_TEMP/iti-admin-future.XXXXXX")"; future="$work/repo"; mkdir "$future"
server_pid=
trap 'if test -n "${server_pid:-}"; then kill "$server_pid" 2>/dev/null || true; fi; rm -rf "$work"' EXIT
( cd "$base" && tar --exclude='./dist' --exclude='./.git' --exclude='./qa-previous-k' --exclude='*/__pycache__' --exclude='./data/local-backup.json' -cf - . ) | ( cd "$future" && tar -xf - )
cd "$future"
git init -q -b release
git -c user.name='Isolated QA' -c user.email='qa@example.invalid' commit --allow-empty -qm 'isolated synthetic parent only'
git clone --bare -q . "$work/local-qa-origin.git"; git remote add origin "$work/local-qa-origin.git"
node - "$work/proposal.json" <<'JS'
const fs=require('fs'),crypto=require('crypto'),{execFileSync}=require('child_process'),A=require('./js/admin-publish.js');const bank=require('./data/published.json'),receipt=require('./tools/public-quality-receipt.json'),parent=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();const a=bank.questions.find(q=>q.id===101),w=bank.questions.find(q=>q.id===49),role=bank.positions.find(p=>bank.questions.some(q=>q.positionIds?.includes(p.id))),cat=bank.categories[0],max=Math.max(...bank.questions.map(q=>q.id),...Object.keys(bank.removedQuestions||{}).map(Number));const edit={...a,answer:a.answer+'\n这是一条完全合成的管理员正式流程测试追加文字，不是对外题库内容。',_adminIntent:{kind:'edit',before:{answer:a.answer},keys:['answer']}};const add={...w,id:max+1,createdAt:bank.publishedAt,title:'隔离测试新增题：Linux操作系统如何安全排查端口占用？',body:'合成练习题，仅用于保护岗位必考覆盖的本机测试，不对外发布。',answer:'Linux中确认占用端口的程序、服务及其监听地址，查明业务归属并按授权和变更流程处理；先查看日志、核对监听服务，再采用安全、可逆的措施并验证。',source:'manual',reviewedAt:0,reviewedBy:null,aiScore:0,_adminIntent:{kind:'add',keys:A.fields}};const r={...role,name:role.name+'（隔离测试）',_adminMetaIntent:{kind:'edit',keys:['name'],before:{name:role.name}}};const c={...cat,description:(cat.description||'')+' 隔离合成元数据修改',_adminMetaIntent:{kind:'edit',keys:['description'],before:{description:cat.description}}};const replacement=bank.questions.find(q=>q.categoryId===w.categoryId&&q.id!==w.id)?.id||null;const anchor={release:receipt.releaseVersion,version:bank.version,at:bank.publishedAt,publishedSha256:receipt.approvedBankSha256};(async()=>{const p=await A.makeProposal({base:bank,receipt,rows:[edit,add],anchor,parent,mode:'manual',crypto:crypto.webcrypto,tombstones:[{id:w.id,createdAt:w.createdAt,replacementId:replacement}],metadata:{positions:[r],categories:[c]}});fs.writeFileSync(process.argv[2],JSON.stringify({head:parent,requestId:p.requestId,proposal:p.body,retryDeployment:false}));console.log('LOCAL_SYNTHETIC_ONLY_PROPOSAL',p.body.ops.length,p.body.metaOps.length);})();
JS
node tools/admin-publish-prepare.mjs apply "$work/proposal.json"
# The original private key is never available. This is an isolated, generated
# public verification key only, unrelated to the actual user/Worker key.
node - "$work/synthetic-ai-key.json" <<'JS'
const fs=require('fs'),{generateKeyPairSync}=require('crypto');const {publicKey,privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});fs.writeFileSync('tools/ai-result-public-jwk.json',JSON.stringify(publicKey.export({format:'jwk'}))+'\n');fs.writeFileSync(process.argv[2],JSON.stringify({syntheticOnly:true,privateJwk:privateKey.export({format:'jwk'})}),{mode:0o600});
JS
GITHUB_EVENT_NAME=repository_dispatch ITI_ADMIN_CI=1 ITI_ADMIN_PREVIOUS_DIST="$base/dist" node tools/build-pages.mjs
export ITI_CI_PREVIOUS_DIST="$base/dist" ITI_QA_REAL_PREVIOUS_BANK=1
export ITI_QA_CHANGED_IDS="$(node -e 'console.log(JSON.stringify(require("./tools/public-quality-receipt.json").adminHistory.at(-1).edits.map(e=>e.id)))')"
node tools/release-qa-context.cjs
node tools/ci-release-static.mjs
node tools/admin-publish-test.cjs
python tools/ci-release-browser.py
ITI_QA_DIST=1 CASES=numeric,mixed-marked,invalid-keyid,local-preserved,local-tombstone,local-only-unknown python tools/weak-sync-browser.py
ITI_QA_DIST=1 python tools/account-body-sync-browser.py

# Actual signed AI UI, solely mocked valid receipts and a synthetic test key.
ITI_CI_PORT=4664 node tools/ci-release-ui-server.mjs > "$work/ui-server.log" 2>&1 &
server_pid=$!
python - <<'PYREADY'
import time,urllib.request
for _ in range(80):
 try:
  with urllib.request.urlopen('http://127.0.0.1:4664/__ci_control?phase=current',timeout=2) as response:
   assert response.status==200;break
 except Exception: time.sleep(.25)
else: raise RuntimeError('loopback QA server unavailable')
PYREADY
ITI_AI_SYNTHETIC_ONLY=1 ITI_AI_SYNTHETIC_JWK_FILE="$work/synthetic-ai-key.json" ITI_CI_SOURCE="$future" ITI_CI_DIST="$future/dist" ITI_CI_ORIGIN=http://127.0.0.1:4664 python tools/preflight-ai-positive-ui.py
