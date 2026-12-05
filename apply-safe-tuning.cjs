'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert');
const backup='backup-before-tuning',manifest=JSON.parse(fs.readFileSync(path.join(backup,'manifest.json'),'utf8').replace(/^\uFEFF/,''));
function hash(p){return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')}
for(const r of manifest){assert.equal(hash(path.join(backup,r.file)),r.sha256.toLowerCase());assert.equal(hash(r.file),r.sha256.toLowerCase(),'Current file differs: '+r.file)}
let s=fs.readFileSync('main.js','utf8');
const a="if(useNativeShim)app.commandLine.appendSwitch('host-resolver-rules','MAP orbit-sync.netlify.app 75.2.60.5');";assert(s.includes(a));
s=s.replace(a,a+"\nif(useNativeShim){try{const os=require('os');os.setPriority(process.pid,os.constants.priority.PRIORITY_ABOVE_NORMAL)}catch(e){}['disable-background-networking','disable-renderer-backgrounding','disable-background-timer-throttling'].forEach(f=>app.commandLine.appendSwitch(f));app.commandLine.appendSwitch('js-flags','--max-old-space-size=1024');}");
const b=s.indexOf("if(useNativeShim){const nlog=require('./request-log');const filter="),z=s.indexOf("\nif(!useNativeShim)",b);assert(b>=0&&z>b);
s=s.slice(0,b)+"if(useNativeShim)require('./scoped-tracker-filter').install(ses,require('electron').webContents);"+s.slice(z);
const fatal="app.whenReady().then(test?diag:uiTest?verifyUI:game).catch(e=>{fs.writeFileSync(path.join(root,'electron18-error.txt'),String(e));app.quit()});";
assert(s.includes(fatal));s=s.replace(fatal,"app.whenReady().then(test?diag:uiTest?verifyUI:game).catch(e=>{require('./request-log').fatalStartup(e);app.quit()});");
s=s.replace("if(!ok){dialog.showErrorBox('Hardware renderer not available'","if(!ok){require('./request-log').fatalStartup(new Error('D3D9Ex unavailable'));dialog.showErrorBox('Hardware renderer not available'");
const oldBlur="if(win.webContents.getURL().startsWith('https://starblast.io/'))win.webContents.insertCSS";
assert(s.includes(oldBlur));s=s.replace(oldBlur,"if((()=>{try{const u=new URL(win.webContents.getURL());return u.origin==='https://starblast.io'&&u.pathname==='/'}catch(e){return false}})())win.webContents.insertCSS");
assert(s.includes("will-prevent-unload"));assert(s.includes("hotkeys=require('./function-keys')"));assert(!s.includes('enable-zero-copy'));
let l=fs.readFileSync('request-log.js','utf8'),i=l.indexOf('const queue=[];');assert(i>0);l=l.slice(0,i)+"function log(){}\\nfunction fatalStartup(e){try{fs.appendFileSync(file,JSON.stringify({at:new Date().toISOString(),event:'fatal-startup',error:e&&e.message==='D3D9Ex unavailable'?'D3D9Ex unavailable':(e&&e.name||'Error')})+'\\\\n','utf8')}catch(_){} }\\nmodule.exports={log,destination,classify,fatalStartup};\\n".replace(/\\n/g,'\n');
// construct logger tail directly, avoiding escaped newline substitution
l=l.slice(0,l.indexOf('function log(){}'))+["function log(){}","function fatalStartup(e){try{fs.appendFileSync(file,JSON.stringify({at:new Date().toISOString(),event:'fatal-startup',error:e&&e.message==='D3D9Ex unavailable'?'D3D9Ex unavailable':(e&&e.name||'Error')})+'\\n','utf8')}catch(_){} }","module.exports={log,destination,classify,fatalStartup};",""].join('\n');
let d=fs.readFileSync('discord-internal.js','utf8'),j=d.indexOf('function log(event,raw,reason){'),k=d.indexOf('function httpsURL(',j);assert(j>=0&&k>j);d=d.slice(0,j)+'function log(){}\n'+d.slice(k);
const vm=require('vm');for(const [p,c] of [['main.js',s],['request-log.js',l],['discord-internal.js',d]])new vm.Script(c,{filename:p});
for(const [p,c] of [['main.js',s],['request-log.js',l],['discord-internal.js',d]])fs.writeFileSync(p,c,'utf8');
console.log('TUNING_INSTALLED');
