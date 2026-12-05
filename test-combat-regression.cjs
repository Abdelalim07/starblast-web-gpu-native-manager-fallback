'use strict';
const fs=require('fs'),assert=require('assert'),crypto=require('crypto'),{install,normalizeRoom}=require('./function-keys');
const actions=[];let input,full=false;
const win={isDestroyed:()=>false,isFullScreen:()=>full,setFullScreen:v=>{full=v;actions.push('fullscreen')},webContents:{on:(e,h)=>{if(e==='before-input-event')input=h},reload:()=>actions.push('reload'),executeJavaScript:async()=> '#2692@51.255.91.80:3017'}};
install(win,{clipboard:{readText:()=> '#2692@51.255.91.80:3017'},navigate:async u=>actions.push(u),openServerlist:()=>actions.push('serverlist'),combatToggle:()=>actions.push('turbo')});
(async()=>{for(const key of ['F1','F2','F3','F4','F5','F6','F11']){let prevented=false;input({preventDefault(){prevented=true}},{type:'keyDown',key,isAutoRepeat:false});assert(prevented,key);await new Promise(r=>setImmediate(r))}
assert.deepStrictEqual(actions,['https://starblast.io/','serverlist','https://starblast.io/modding.html','https://starblast.io/#2692@51.255.91.80:3017','reload','turbo','fullscreen']);
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
for(const f of ['package.json','quit-control.js','userscript-manager.js','userscript-core.js','scoped-tracker-filter.js'])assert.equal(hash(f),hash('backup-combat-fix/'+f),f);
const rows=JSON.parse(fs.readFileSync('Userscripts/index.json')),g=rows.find(r=>r.meta.name==='GENESIS');assert(g.enabled);assert.equal(hash('Userscripts/'+g.id+'.user.js'),'8775ec81906b27d783ae3834f499de4dd3df15682e6ce7c63723acf2081da777');
console.log('PASS F1-F6/F11 dispatch, direct room link, unchanged QUIT, source hash, core and manager');})().catch(e=>{console.error(e.message);process.exitCode=1});
