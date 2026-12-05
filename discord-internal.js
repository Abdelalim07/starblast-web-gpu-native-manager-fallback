'use strict';
const path=require('path'),fs=require('fs');
const DISCORD=new Set(['discord.com','discordapp.com']);
const CALLBACKS=new Set(['orbit-sync.netlify.app','relay.latruffhivernale.com','starblast.io','www.starblast.io']);
const logFile=path.join(__dirname,'Userscripts','error.log');
function log(){}
function httpsURL(raw){if(typeof raw!=='string'||raw.length>16384)return null;try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port?u:null}catch(e){return null}}
function authorization(raw){
 const u=httpsURL(raw);if(!u||!DISCORD.has(u.hostname)||u.hash||!['/oauth2/authorize','/api/oauth2/authorize'].includes(u.pathname))return null;
 for(const k of u.searchParams.keys())if(/^(access_token|refresh_token|id_token|token|code|client_secret|password)$/i.test(k))return null;
 const redirect=httpsURL(u.searchParams.get('redirect_uri'));if(!redirect||redirect.hash||!CALLBACKS.has(redirect.hostname)||!u.searchParams.get('client_id'))return null;
 return {url:u.href,callback:redirect,scope:(u.searchParams.get('scope')||'').slice(0,300),responseType:(u.searchParams.get('response_type')||'').slice(0,40)};
}
function entry(raw){const direct=authorization(raw);if(direct)return direct;const u=httpsURL(raw);if(!u||u.hostname!=='relay.latruffhivernale.com'||u.hash||!u.searchParams.has('code'))return null;for(const k of u.searchParams.keys())if(/^(access_token|refresh_token|id_token|token|client_secret|password)$/i.test(k))return null;return {url:u.href,callback:u,scope:'Relay entry; Discord consent is separate',relayEntry:true};}
function navigationAllowed(raw,info){const u=httpsURL(raw);if(!u)return false;if(DISCORD.has(u.hostname))return !info||!info.relayEntry||!!authorization(raw);if(info&&info.relayEntry)return u.origin===info.callback.origin;if(!info||!info.callback)return false;const c=info.callback;if(u.origin!==c.origin||u.pathname!==c.pathname)return false;for(const [k,v] of c.searchParams)if(u.searchParams.get(k)!==v)return false;return true}
function popupOptions(partition){return {show:true,width:520,height:740,minWidth:400,minHeight:500,autoHideMenuBar:true,title:'Discord authorization',webPreferences:{partition:partition||'persist:starblast',preload:path.join(__dirname,'discord-popup-preload.js'),nodeIntegration:false,nodeIntegrationInSubFrames:false,contextIsolation:true,sandbox:true,webSecurity:true,allowRunningInsecureContent:false,webviewTag:false}}}
function install(win,{dialog,BrowserWindow}){
 const wc=win.webContents;let manual=null,skProvider=null;
 function reveal(child){if(child.isDestroyed())return;if(child.isMinimized())child.restore();child.show();child.focus()}
 function approve(info){return dialog.showMessageBoxSync(win,{type:'question',buttons:['Cancel','Continue to Discord'],defaultId:0,cancelId:0,title:'Discord authorization',message:info.relayEntry?'Open the GENESIS relay authorization page?':'Authorize this application on Discord?',detail:(info.relayEntry?'Destination: ':'Callback: ')+info.callback.hostname+(info.relayEntry?'':info.callback.pathname)+'\nRequested scopes: '+(info.scope||'(not specified)')+'\nOnly continue if you trust the requesting service. This browser engine is old.'})===1}
 function protect(child,info,pending){
  const contents=child.webContents;
  contents.setWindowOpenHandler(({url})=>{log('child-window.open',url,'denied nested popup');return {action:'deny'}});
  function nav(e,u){if(pending){const next=entry(u);if(!next||!approve(next)){log('popup-navigation',u,'denied: initial navigation not approved');e.preventDefault();return}info=next;pending=false;log('popup-navigation',u,'authorization approved');return}
   if(info&&info.relayEntry){const direct=authorization(u);if(direct){if(!approve(direct)){log('popup-navigation',u,'cancelled');e.preventDefault();return}info=direct;log('popup-navigation',u,'Discord authorization approved');return}}
   const ok=navigationAllowed(u,info);log('popup-navigation',u,ok?'allowed':'denied');if(!ok)e.preventDefault()}
  contents.on('will-navigate',nav);
  contents.on('will-redirect',(e,u,isInPlace,isMainFrame)=>{if(isMainFrame!==false)nav(e,u)});
  contents.on('did-fail-load',(e,code,desc,u,main)=>{if(main)log('popup-load-error',u,'error code '+code)});
  contents.on('did-finish-load',()=>{log('popup-loaded',contents.getURL(),'finished');reveal(child)});
  contents.on('will-attach-webview',e=>e.preventDefault());child.setMenu(null);
 }
 wc.setWindowOpenHandler(({url})=>{
  if(skProvider&&skProvider.handlePopup(url))return {action:'deny'};
  log('window.open',url,'requested');
  const info=entry(url),blank=url==='about:blank'||url==='';
  if(!info&&!blank){log('window.open',url,'denied: unapproved authorization URL');return {action:'deny'}}
  if(info&&!approve(info)){log('window.open',url,'cancelled');return {action:'deny'}}
  log('window.open',url,info?'allowed':'allowed blank; first navigation restricted');return {action:'allow',overrideBrowserWindowOptions:popupOptions()}
 });
 wc.on('did-create-window',(child,details)=>{const info=entry(details.url),blank=details.url==='about:blank'||details.url==='';if(!info&&!blank){child.destroy();return}protect(child,info,blank);reveal(child);log('popup-created',details.url,'visible='+child.isVisible())});
 function handleNavigation(event,url){if(skProvider&&require('./src/sk-provider').isSK(wc.getURL()))return skProvider.handleNavigation(event,url);if(!entry(url))return false;log('game-navigation',url,'opening authorization popup');event.preventDefault();wc.executeJavaScript('window.open('+JSON.stringify(url)+', "_blank", "popup,width=520,height=740"); true;',true).catch(()=>log('game-navigation',url,'popup failed'));return true}
 function openFromGM(raw){log('GM_openInTab',raw,'requested');if(!entry(raw)){log('GM_openInTab',raw,'denied: unapproved authorization URL');return false}wc.executeJavaScript('window.open('+JSON.stringify(raw)+', "_blank", "popup,width=520,height=740"); true;',true).catch(()=>log('GM_openInTab',raw,'popup failed'));return true}
 function openDiscord(){if(manual&&!manual.isDestroyed()){manual.focus();return}manual=new BrowserWindow(Object.assign(popupOptions(),{parent:win,title:'Discord'}));protect(manual,null,false);manual.on('closed',()=>{manual=null});manual.loadURL('https://discord.com/').catch(()=>dialog.showErrorBox('Discord','Discord did not load. The Chromium version may no longer be supported.'))}
 return {handleNavigation,openDiscord,openFromGM,log,setSKProvider:p=>{skProvider=p}};
}
module.exports={authorization,entry,navigationAllowed,popupOptions,install,log};
