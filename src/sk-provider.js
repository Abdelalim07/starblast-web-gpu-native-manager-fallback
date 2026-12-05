'use strict';
const {normalizeStarblastTarget}=require('./room-target');
const SK='https://sk-serverlist.pages.dev',LOGIN=SK+'/api/auth/discord/login',CALLBACK=SK+'/api/auth/discord/callback';
function https(raw){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port?u:null}catch(_){return null}}
function isSK(raw){const u=https(raw);return !!u&&u.origin===SK}
function isLogin(raw){return raw===LOGIN}
function room(raw){const u=https(raw);return u&&u.origin==='https://starblast.io'&&u.pathname==='/'&&u.hash&&!u.search?normalizeStarblastTarget(raw):null}
function authRequest(raw){const u=https(raw);if(!u||!['discord.com','discordapp.com'].includes(u.hostname)||!['/oauth2/authorize','/api/oauth2/authorize'].includes(u.pathname)||u.hash)return null;const p=u.searchParams;if(p.get('redirect_uri')!==CALLBACK||p.get('response_type')!=='code'||!/^\d{16,22}$/.test(p.get('client_id')||'')||!/^[A-Za-z0-9_-]{24,256}$/.test(p.get('state')||'')||p.get('scope')!=='identify')return null;for(const k of p.keys())if(/^(token|access_token|refresh_token|id_token|password|client_secret|code)$/i.test(k))return null;return {state:p.get('state'),client:p.get('client_id')}}
function flow(){let phase='login',auth=null;return {allow(raw){const u=https(raw);if(!u)return false;
 if(phase==='login'){const a=authRequest(raw);if(a){auth=a;phase='discord';return true}return raw===LOGIN}
 if(phase==='discord'){
  if(u.origin===SK&&u.pathname==='/api/auth/discord/callback'&&!u.hash&&u.searchParams.get('state')===auth.state&&(u.searchParams.has('code')||u.searchParams.has('error'))){phase='callback';return true}
  if(!['discord.com','discordapp.com'].includes(u.hostname))return false;
  if(['/oauth2/authorize','/api/oauth2/authorize'].includes(u.pathname)){const a=authRequest(raw);return !!a&&a.state===auth.state&&a.client===auth.client}return true}
 if(phase==='callback'&&u.origin===SK&&u.pathname==='/fleet/'&&!u.hash&&Array.from(u.searchParams.keys()).every(k=>k==='access')){phase='done';return true}
 return phase==='done'&&u.origin===SK&&u.pathname==='/fleet/'&&!u.hash;
 },complete(raw){const u=https(raw);return phase==='done'&&!!u&&u.origin===SK&&u.pathname==='/fleet/'}}}
function install(win,{BrowserWindow,dialog,navigation}){
 let child=null,opening=false;const wc=win.webContents;
 function fromSK(){return !win.isDestroyed()&&isSK(wc.getURL())}
 async function login(){if(!fromSK()||opening)return;if(child&&!child.isDestroyed()){child.focus();return}opening=true;
 try{const a=await dialog.showMessageBox(win,{type:'question',title:'SK Discord authorization',message:'Connect Discord to SK Fleet Tools?',detail:'Continue only if you trust SK. Discord will request identify access. You must approve the consent yourself.',buttons:['Cancel','Continue'],defaultId:0,cancelId:0});if(a.response!==1||!fromSK())return;
 const f=flow();child=new BrowserWindow({parent:win,width:540,height:740,autoHideMenuBar:true,title:'SK Discord authorization',webPreferences:{partition:'persist:starblast',nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,allowRunningInsecureContent:false,webviewTag:false}});
 const w=child;w.setMenu(null);w.webContents.setWindowOpenHandler(()=>({action:'deny'}));const nav=(e,u,_inPlace,main)=>{if(main===false)return;if(!f.allow(u)){e.preventDefault();dialog.showMessageBox(w,{type:'warning',message:'Unexpected authorization destination blocked.'}).catch(()=>{})}};
 w.webContents.on('will-navigate',nav);w.webContents.on('will-redirect',nav);w.webContents.on('will-attach-webview',e=>e.preventDefault());
 w.webContents.on('did-finish-load',()=>{const u=w.webContents.getURL();if(f.complete(u)){if(fromSK())navigation.navigate(u).catch(()=>{});w.close()}});
 w.on('closed',()=>{if(child===w)child=null});await w.loadURL(LOGIN);
 }catch(_){if(child&&!child.isDestroyed())child.close();if(fromSK())dialog.showMessageBox(win,{type:'warning',message:'SK authorization could not open. Try again later.'}).catch(()=>{})}finally{opening=false}}
 function dispatch(raw){if(!fromSK())return false;if(isLogin(raw)){setImmediate(()=>login());return true}const r=room(raw);if(r){setImmediate(()=>{if(fromSK())navigation.navigate(r).catch(()=>{})});return true}return false}
 return {handleNavigation(e,u){if(dispatch(u)){e.preventDefault();return true}return false},handlePopup(u){if(!fromSK())return false;if(dispatch(u))return true;if(isSK(u)){setImmediate(()=>{if(fromSK())navigation.navigate(u).catch(()=>{})})}return true},login};
}
module.exports={isSK,isLogin,room,authRequest,flow,install};