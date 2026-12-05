'use strict';
const path=require('path');
const {configure,preferences}=require('./session'),gpu=require('./gpu-and-flags'),diagnostics=require('./diagnostics');
async function start(electron,{root,native,verify=false,gpuOnly=false,startRadar=false}){
 const {app,BrowserWindow,session,dialog,clipboard,ipcMain}=electron;
 const config=await configure(session,{native,root});
 const win=new BrowserWindow({width:1100,height:780,title:'Starblast Web (GPU) - Native Manager Fallback',webPreferences:native&&!gpuOnly?Object.assign(preferences(),{preload:path.join(root,'preload.js')}):preferences()});
 if(gpuOnly){try{const r=await diagnostics.gpuCheck(win,root);diagnostics.save(root,'electron18-gpu-report.json',r)}finally{app.quit()}return}
 const settings=require('./desktop-settings'),store=settings.create(root);
 try{store.begin()}catch(_){}
 app.once('before-quit',()=>{try{store.end()}catch(_){}});
 let manager;
 const discord=require('../discord-internal').install(win,{dialog,BrowserWindow});
 const navigation=require('./navigation').install(win,{ipcMain,discord,native,getManager:()=>manager});
 discord.setSKProvider(require('./sk-provider').install(win,{BrowserWindow,dialog,navigation}));
 const recovery=require('./desktop-recovery').install(electron,win,store,navigation);
 const css=require('fs').readFileSync(path.join(__dirname,'sk-legacy.css'),'utf8');
 const themeParity=require('./sk-theme-parity').installThemeParity;
 win.webContents.on('dom-ready',()=>{if(require('./sk-provider').isSK(win.webContents.getURL())){const p=store.get();if(p.legacyCSS)win.webContents.insertCSS(css,{cssOrigin:'user'}).catch(()=>recovery.record('compatibility-failed','css'));if(p.themeParity)win.webContents.executeJavaScript('('+themeParity.toString()+')()').catch(()=>recovery.record('compatibility-failed','colors'))}});
 const hotkeys=require('../function-keys').install(win,{clipboard,navigate:navigation.navigate,openServerlist:()=>navigation.navigate('https://sk-serverlist.pages.dev/'),getBindings:()=>store.get().keybindings,onError:()=>recovery.record('shortcut-failed','navigation')});
 const control=require('./desktop-control').install(electron,win,{root,store,recovery,navigation,hotkeys,discord,getManager:()=>manager});
 require('./menu').install(electron,win,{root,native,hotkeys,navigation,discord,getManager:()=>manager,extension:config.extension,preferences,control});
 if(native)manager=require('../userscript-manager')(root,()=>win,discord);
 const report=verify&&store.get().profile==='balanced'?diagnostics.observe(win,root):null;
 const check=await diagnostics.gpuCheck(win,root);
 if(!check.hardwareD3D9Ex){dialog.showErrorBox('Hardware renderer not available','Direct3D9Ex was not confirmed. Restore the backup.');return}
 const startTarget=settings.routes[store.startup(startRadar)];
 try{if(store.get().fastStartup||startTarget===settings.routes.play)await win.loadURL(startTarget);else await navigation.navigate(startTarget)}catch(_){recovery.record('startup-page-failed','load');control.open()}
 if(store.previous()&&store.get().profile==='balanced')control.open();
 if(native)gpu.elevateMainProcessNetworkPriority(app);
 if(report)setTimeout(report,12000);
 if(startRadar&&verify)setTimeout(async()=>{try{const result=await win.webContents.executeJavaScript("(function(){const t=document.body.innerText;return {origin:location.origin,any:typeof AbortSignal.any,timeout:typeof AbortSignal.timeout,roomCounts:(t.match(/\\b\\d+\\s+ROOMS?\\s*\\/\\s*(?:EUROPE|AMERICA|ASIA)/gi)||[]).slice(0,8),unreachable:/Room sources are currently unreachable/i.test(t),noLiveData:/No live data received yet/i.test(t)}})()");diagnostics.save(root,'radar-live-recovery.json',{at:new Date().toISOString(),result})}catch(e){diagnostics.save(root,'radar-live-recovery.json',{at:new Date().toISOString(),error:e.name})}},12000);
 if(startRadar&&verify&&process.argv.includes('--sk-enhancement-check'))setTimeout(async()=>{try{const r=await win.webContents.executeJavaScript("(function(){const t=document.body.innerText,s=getComputedStyle(document.documentElement);return {path:location.pathname,frame:s.getPropertyValue('--sk-frame').trim(),roomCounts:t.match(/\\b\\d+\\s+ROOMS?\\s*\\/\\s*(?:EUROPE|AMERICA|ASIA)/gi)||[],reachable:!/Room sources are currently unreachable/i.test(t)}})()");await navigation.navigate('https://sk-serverlist.pages.dev/fleet/');const f=await win.webContents.executeJavaScript("(async function(){const response=await fetch('/api/auth/session',{credentials:'same-origin',cache:'no-store'}),j=await response.json();return {path:location.pathname,status:response.status,configured:j.configured===true,state:['signed_out','approved','pending','rejected','configuration_required'].includes(j.state)?j.state:'other'}})()");diagnostics.save(root,'sk-enhancement-live.json',{at:new Date().toISOString(),radar:r,fleet:f})}catch(e){diagnostics.save(root,'sk-enhancement-live.json',{at:new Date().toISOString(),error:e.name})}},15000);
 if(startRadar&&verify&&process.argv.includes('--color-parity-check'))setTimeout(async()=>{try{const result=await win.webContents.executeJavaScript("(function(){const root=document.documentElement,s=getComputedStyle(root),t=document.body.innerText;const pick=selector=>Array.from(document.querySelectorAll(selector)).slice(0,30).map(e=>{const c=getComputedStyle(e);return {clan:c.getPropertyValue('--clan').trim(),compatInk:c.getPropertyValue('--sk-compat-clan-ink').trim(),compatScore:c.getPropertyValue('--sk-compat-score').trim(),color:c.color,background:c.backgroundColor,border:c.borderTopColor,width:c.borderTopWidth}});return {origin:location.origin,theme:root.dataset.theme,palette:root.dataset.palette,marker:root.dataset.skColorParity,accent:s.getPropertyValue('--accent').trim(),frame:s.getPropertyValue('--sk-frame').trim(),rooms:t.match(/\\b\\d+\\s+ROOMS?\\s*\\/\\s*(?:EUROPE|AMERICA|ASIA)/gi)||[],reachable:!/Room sources are currently unreachable/i.test(t),badges:pick('.clan-badge'),segments:pick('.distribution>div'),selected:pick('.room.selected'),nativeCanvas:Function.prototype.toString.call(HTMLCanvasElement.prototype.getContext).includes('[native code]')}})()");diagnostics.save(root,'color-parity-live.json',{at:new Date().toISOString(),result})}catch(e){diagnostics.save(root,'color-parity-live.json',{at:new Date().toISOString(),error:e.name})}},12500);
 if(startRadar&&verify&&process.argv.includes('--quality-check'))setTimeout(()=>require('./quality-check').check(win,root).catch(()=>{}),12000);
 if(verify&&manager) { /* verification uses read-only observation; no auth click */ }
 return win;
}
module.exports={start};