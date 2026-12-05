'use strict';
function allowed(raw){try{const u=new URL(raw);return u.protocol==='https:'&&u.hostname==='starblast.io'&&!u.username&&!u.password&&!u.port}catch(_){return false}}
function install(win,{ipcMain,discord,getManager,native,reportQuit}){
 let navigating=false;
 const wc=win.webContents;
 function isGameRoom(){try{const u=new URL(wc.getURL());return u.origin==='https://starblast.io'&&!!u.hash}catch(_){return false}}
 async function navigate(target){if(navigating||win.isDestroyed())return;navigating=true;try{const manager=getManager();if(manager)manager.reset();await win.loadURL('about:blank');if(!win.isDestroyed())await win.loadURL(target)}finally{navigating=false}}
 function quit(){return navigate('https://starblast.io/').catch(()=>{})}
 wc.on('will-prevent-unload',event=>{if(allowed(wc.getURL()))event.preventDefault()});
 const isSK=require('./sk-provider').isSK;
 wc.on('will-navigate',(event,url)=>{if(discord.handleNavigation(event,url))return;if(!allowed(url)&&!(isSK(wc.getURL())&&isSK(url)))event.preventDefault()});
 wc.on('will-redirect',(event,url,_inPlace,main)=>{if(main!==false&&isSK(wc.getURL())&&!isSK(url)){event.preventDefault()}});
 function trusted(e){return e.sender===wc&&e.senderFrame===wc.mainFrame}
 if(native){const exit=e=>{if(trusted(e)&&isGameRoom())quit()};const audit=(e,result)=>{if(reportQuit&&trusted(e)&&Array.isArray(result))reportQuit(result)};ipcMain.on('sk-quit:exit',exit);ipcMain.on('sk-quit:audit',audit);win.once('closed',()=>{ipcMain.removeListener('sk-quit:exit',exit);ipcMain.removeListener('sk-quit:audit',audit)})}
 return {navigate,quit};
}
module.exports={allowed,install};