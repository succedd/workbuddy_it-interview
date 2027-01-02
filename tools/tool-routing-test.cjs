'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {redact,timeline}=require('../js/local-workbench.js');
const p=require('../js/local-prompt.js');
const s=fs.readFileSync(__dirname+'/../js/hub.js','utf8');
const route=vm.runInNewContext(s.slice(s.indexOf('const catalog ='),s.indexOf('const featured ='))+s.slice(s.indexOf('const synonyms='),s.indexOf('function chromeMarkup'))+';q=>catalog.filter(t=>matches(t,q)).map(t=>toolURL(t,q))');
const checks={'工单整理':'open=ticket','工单交接':'open=ticket','学习计划':'open=beginner-roadmap','故障复盘':'open=postmortem','写一份Nginx 502故障总结':'open=summary','比较方案':'open=compare','网页打不开怎么办':'open=guide','视频转竖屏':'open=9:16','写邮件':'open=email','会议纪要':'open=minutes','tishici':'prompt-generator','luping':'screen-recorder','502超时':'kind=http','192.0.2.15:443 连不上':'port=443','[2001:db8::2]:8443 端口不通':'port=8443','443端口不通':'port=443','8080端口不通':'port=8080','IPv6 8443端口不通':'port=8443','端口0不通':'kind=port','端口65536不通':'kind=port','192.0.2.15 端口不通':'kind=port','443和80端口不通':'kind=port','188888端口不通':'kind=port'};
for(const [q,end] of Object.entries(checks)){const paths=route(q);assert(paths.length===1&&paths[0].endsWith(end),q+' '+paths);assert(!paths[0].includes('192.0.2.'),q);if(paths[0].includes('prompt-generator?'))assert(p.templates.some(t=>t.id===end.split('=')[1]),q)}
for(const t of p.templates){
 const expected="/tools/prompt-generator?open="+t.id;
 for(const title of [t.title,t.title.toLowerCase().replace(/ +/g,"")]){
   const urls=route(title);
   assert(urls.length===1&&urls[0]===expected,title+" "+urls);
 }
}
assert.equal(route("").length,21);
for(const q of ["LenoMusic","leno music","听歌","音乐与音频","歌单","歌词","音乐播放器","音乐下载","音乐库"])assert.deepEqual([...route(q)],["/tools/lenomusic"],q);
assert.equal(route("软件收藏")[0],"/tools/software");
for(const term of ["净卸","CleanAway","怎么卸载软件","软件残留","卸不干净","清理残留"])assert.deepEqual([...route(term)],["/tools/cleanaway"],term);
assert.equal(route("Prompt")[0],"/tools/prompt-generator");
for(const t of p.templates){const txt=p.buildPrompt(t.values);assert(txt.length>70);assert(t.id&&t.category&&t.title);assert(p.searchTemplates(t.category,t.title).includes(t))}
for(const val of ['姓名：测试甲，手机号：13800000000','账号：demo','用户：测试甲','{"name":"测试甲","account":"demo","password":"demo"}','联系人：测试甲','user=demo ip=192.0.2.15 email=demo@example.invalid'])assert(!/测试甲|demo|13800000000|192\.0\./.test(redact(val).s));
const src= ['192.0.2.1 - - [31/Dec/2026:10:01:12 +0800] "GET / HTTP/1.1" 200 502','[31/Dec/2026:10:01:15 +0800] "GET / HTTP/1.1" 502 30','2026-12-31T02:01:08Z WARN 示例','2026-12-31 10:01:25 status=504','2026-12-31 10:03:55 INFO 502 bytes','invalid'];
const a=timeline([{text:src.join('\n'),tz:'+08:00'}]);assert.equal(a.skipped,1);assert.deepEqual(a.rows.map(r=>r.warn),[true,false,true,true,false]);
console.log("PASS 23 intent and port routes, 81 templates, masking, HTTP status vs response size");
