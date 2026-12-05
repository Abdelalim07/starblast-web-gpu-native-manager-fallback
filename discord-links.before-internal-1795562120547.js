'use strict';
const path=require('path'),fs=require('fs'),cp=require('child_process');
function oauthURL(raw){
 if(typeof raw!=='string'||raw.length>8192)return null;
 try{const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||!['discord.com','discordapp.com'].includes(u.hostname)||!['/oauth2/authorize','/api/oauth2/authorize'].includes(u.pathname))return null;
 for(const key of u.searchParams.keys()){if(/^(access_token|refresh_token|id_token|token|code|client_secret|password)$/i.test(key))return null}
 return u.href;
 }catch(e){return null}
}
function openBrave(url,shell){
 const paths=[path.join(process.env.ProgramFiles||'C:\\Program Files','BraveSoftware','Brave-Browser','Application','brave.exe'),path.join(process.env.LOCALAPPDATA||'','BraveSoftware','Brave-Browser','Application','brave.exe')];
 const exe=paths.find(p=>fs.existsSync(p));
 if(!exe)return shell.openExternal(url);
 return new Promise((resolve,reject)=>{const p=cp.spawn(exe,[url],{detached:true,stdio:'ignore',windowsHide:true,shell:false});p.once('error',reject);p.once('spawn',()=>{p.unref();resolve()})});
}
function install(win,{dialog,shell},launch){
 const run=launch||((u)=>openBrave(u,shell));let busy=false;
 async function open(raw){const url=oauthURL(raw);if(!url||busy)return false;busy=true;try{const answer=await dialog.showMessageBox(win,{type:'question',buttons:['Cancel','Open in Brave'],defaultId:0,cancelId:0,title:'Discord authorization',message:'Open the official Discord authorization page in Brave?',detail:'Sign in only on Discord. This client does not read your browser cookies, passwords or OAuth tokens. The service must support its own callback.'});if(answer.response!==1)return false;await run(url);return true}catch(e){dialog.showErrorBox('Discord could not open','Open Discord directly in your modern browser.');return false}finally{busy=false}}
 win.webContents.setWindowOpenHandler(({url})=>{if(oauthURL(url))void open(url);return {action:'deny'}});
 return {open,handleNavigation:(event,url)=>{if(oauthURL(url)){event.preventDefault();void open(url);return true}return false},openDiscord:()=>run('https://discord.com/').catch(()=>dialog.showErrorBox('Discord could not open','Open https://discord.com/ in Brave.'))};
}
module.exports={oauthURL,install};
