'use strict';
const fs=require('fs'),assert=require('assert'),vm=require('vm'),crypto=require('crypto');
const backup='backup-before-approved-enhancements/',manifest=JSON.parse(fs.readFileSync(backup+'manifest.json','utf8').replace(/^\uFEFF/,''));
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
for(const r of manifest){assert.equal(hash(backup+r.file),r.sha256.toLowerCase());assert.equal(hash(r.file),r.sha256.toLowerCase(),r.file)}
let w=fs.readFileSync('src/window.js','utf8'),m=fs.readFileSync('src/menu.js','utf8');
function replace(s,a,b){assert(s.includes(a),a);return s.replace(a,b)}
w=replace(w,' let manager;'," const settings=require('./desktop-settings'),store=settings.create(root);\n try{store.begin()}catch(_){}\n app.once('before-quit',()=>{try{store.end()}catch(_){}});\n let manager;");
w=replace(w," const css=require('fs').readFileSync(path.join(__dirname,'sk-legacy.css'),'utf8');"," const recovery=require('./desktop-recovery').install(electron,win,store,navigation);\n const css=require('fs').readFileSync(path.join(__dirname,'sk-legacy.css'),'utf8');");
w=replace(w,"win.webContents.insertCSS(css,{cssOrigin:'user'}).catch(()=>{});win.webContents.executeJavaScript('('+themeParity.toString()+')()').catch(()=>{})","const p=store.get();if(p.legacyCSS)win.webContents.insertCSS(css,{cssOrigin:'user'}).catch(()=>recovery.record('compatibility-failed','css'));if(p.themeParity)win.webContents.executeJavaScript('('+themeParity.toString()+')()').catch(()=>recovery.record('compatibility-failed','colors'))");
w=replace(w,"onError:()=>{}});","onError:()=>recovery.record('shortcut-failed','navigation')});");
w=replace(w," require('./menu').install(electron,win,{root,native,hotkeys,navigation,discord,getManager:()=>manager,extension:config.extension,preferences});"," const control=require('./desktop-control').install(electron,win,{root,store,recovery,navigation,hotkeys,discord,getManager:()=>manager});\n require('./menu').install(electron,win,{root,native,hotkeys,navigation,discord,getManager:()=>manager,extension:config.extension,preferences,control});");
w=replace(w," const report=verify?diagnostics.observe(win,root):null;"," const report=verify&&store.get().profile==='balanced'?diagnostics.observe(win,root):null;");
w=replace(w," if(startRadar)await navigation.navigate('https://sk-serverlist.pages.dev/');else await win.loadURL('https://starblast.io/');"," const startTarget=settings.routes[store.startup(startRadar)];\n try{if(store.get().fastStartup||startTarget===settings.routes.play)await win.loadURL(startTarget);else await navigation.navigate(startTarget)}catch(_){recovery.record('startup-page-failed','load');control.open()}\n if(store.previous()&&store.get().profile==='balanced')control.open();");
m=replace(m,"extension,preferences})","extension,preferences,control})");
m=replace(m,"item('Play','F1'),","{label:'Control center / command palette',accelerator:'Ctrl+K',click:()=>control.open()},{label:'Copy game screenshot to clipboard',accelerator:'Ctrl+Shift+S',click:()=>control.screenshot().catch(()=>{})},item('Play','F1'),");
for(const [f,s] of Object.entries({'src/window.js':w,'src/menu.js':m}))new vm.Script(s,{filename:f});
for(const [f,s] of Object.entries({'src/window.js':w,'src/menu.js':m}))fs.writeFileSync(f,s);
console.log('APPROVED_FEATURES_INTEGRATED');