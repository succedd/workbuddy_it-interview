/* Build-time real initial homepage, using the exact runtime markup and public release data.
 * The VM has no filesystem/network/local visitor state; only explicitly supplied public code. */
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
const read=(r,p)=>fs.readFileSync(path.join(r,p),'utf8');
export function staticHome(root,dist,meta){
 const c=vm.createContext({document:{addEventListener(){},querySelector(){return null}},localStorage:{getItem(){return null}},console:{warn(){},error(){}}});c.window=c;c.ITI_RELEASE=meta;
 vm.runInContext(read(root,'js/utils.js'),c,{timeout:2000});c.U.icon=name=>/^[a-zA-Z]+$/.test(name)?'<span class="ic iti-static-icon" data-iti-icon="'+name+'" aria-hidden="true"></span>':'';
 for(const p of ['js/learn-hub.js','js/hub.js'])vm.runInContext(read(root,p),c,{filename:p,timeout:2000});
 vm.runInContext(read(dist,'js/docs/lazy-home.js'),c,{timeout:2000});
 const home=c.Hub.homeMarkup(c.ITIHomeData.roles,true),top=c.Hub.chromeMarkup().replace('data-nav="portal"','data-nav="portal" aria-current="page"').replace('id="theme-btn"','id="theme-btn" disabled');
 if(!home.includes('data-iti-first="1"')||!home.includes(meta.homeUpdates[0].title)||!c.ITIHomeData.roles.length||/<img\b|<script\b/i.test(home))throw Error('invalid public initial homepage');
 const squeeze=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').replace(/\s*([{}:;,])\s*/g,'$1').trim();
 const vars=new Set(['--bg','--bg-elevated','--bg-subtle','--border','--border-strong','--text','--text-secondary','--c-primary','--primary-ink','--font-zh']);
 const data=read(root,'css/variables.css')+'\n'+read(root,'css/palettes.css');
 const tokens=[...data.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m=>{const sel=m[1].trim();if(sel.includes('.hub-three .hub-'))return sel+'{'+m[2]+'}';if(sel!==':root'&&!/^html\[data-(?:theme|palette)=['"]?[a-z]+['"]?\]$/.test(sel))return '';const d=m[2].split(';').map(x=>x.trim()).filter(x=>vars.has(x.split(':')[0].trim())).join(';');return d?sel+'{'+d+'}':'';}).join('');
 const [early,late]=read(root,'tools/static-home-critical.css').split('/* ITI_SECONDARY_CRITICAL */');
 const mobile=`@media(max-width:1000px){.hc .hub-three{grid-template-columns:repeat(2,minmax(0,1fr))}.hc .hub-entry{padding:20px;min-height:175px}.hc .hub-entry h2{font-size:25px}.hc .hub-entry p{font-size:13px}}@media(max-width:720px){.hc #topbar{height:58px;gap:16px;padding-inline:14px}.hc #topbar .brand{font-size:16px;gap:6px}.hc #topbar .logo{width:30px;height:30px;font-size:15px}.hc .hub-nav{gap:12px}.hc .hub-nav a{font-size:13px}.hc .main{padding:20px 14px 32px}.hc .hub-home-title{margin-bottom:15px}.hc .hub-home-title h1{font-size:24px}.hc #hub-search{margin-bottom:18px}.hc .hub-three{grid-template-columns:1fr;gap:10px}.hc .hub-entry{padding:20px 22px;min-height:140px}.hc .hub-entry p{margin:6px 0 16px}}@media(max-width:420px){.hc #topbar{gap:8px;padding-inline:10px}.hc #topbar .brand{font-size:15px;gap:4px}.hc #topbar .logo{width:27px;height:27px}.hc .hub-nav{gap:9px}.hc .hub-nav a{font-size:12px}.hc #theme-btn{width:31px}}@media(max-width:520px){.hc body{--topbar-h:84px}.hc #topbar{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:44px 39px;height:84px;gap:0;padding-inline:10px}.hc #topbar .brand{grid-area:1/1;justify-self:start}.hc #topbar .topbar-actions{grid-area:1/2;justify-self:end}.hc .hub-nav{grid-area:2/1/3/3;width:100%;min-width:0;justify-content:space-between;gap:3px}.hc .hub-nav a{min-width:0;font-size:13px;padding-inline:3px}}`;
 const sharedGrid=read(root,'css/hub.css').match(/\/\* ITI_FEATURED_GRID_START \*\/([\s\S]*?)\/\* ITI_FEATURED_GRID_END \*\//);
 if(!sharedGrid)throw Error('featured grid CSS not found');
 const css=squeeze(tokens+'\n'+early+mobile), rest=squeeze(late+'\n'+sharedGrid[1]);
 if(/url\(/i.test(css+rest)||Buffer.byteLength(css+rest)>16*1024)throw Error('critical CSS may not fetch resources or exceed budget');
 // Compact indentation without removing the single semantic word space.
 const compactHtml=s=>s.replace(/\n[ \t]*/g,' ');
 return {home:compactHtml(home.replace('<!-- ITI_STATIC_REST_STYLE -->','<style id="iti-secondary-home">'+rest+'</style>')),top:compactHtml(top),css};
}
