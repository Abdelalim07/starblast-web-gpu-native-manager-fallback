'use strict';
const BLOCKED_TRACKER_HOSTS=new Set(['google-analytics.com','googletagmanager.com','doubleclick.net','googlesyndication.com']);
const installed=new WeakSet();
function isTracker(host){return Array.from(BLOCKED_TRACKER_HOSTS).some(d=>host===d||host.endsWith('.'+d))}
function isGamePage(raw){try{const u=new URL(raw);return u.origin==='https://starblast.io'&&u.pathname==='/'&&!u.username&&!u.password}catch(_){return false}}
function shouldBlock(details,source){
 try{
  const target=new URL(details.url);
  return isGamePage(source)&&['http:','https:'].includes(target.protocol)&&
   details.resourceType!=='mainFrame'&&details.resourceType!=='subFrame'&&details.resourceType!=='webSocket'&&
   isTracker(target.hostname)&&(!details.referrer||isGamePage(details.referrer));
 }catch(_){return false}
}
function attachCleanNetworkGuard(ses,webContents){
 if(installed.has(ses))return;
 const urls=Array.from(BLOCKED_TRACKER_HOSTS).flatMap(d=>['*://'+d+'/*','*://*.'+d+'/*']);
 ses.webRequest.onBeforeRequest({urls},(details,callback)=>{
  let cancel=false;
  try{const wc=Number.isInteger(details.webContentsId)?webContents.fromId(details.webContentsId):null;
   if(wc&&!wc.isDestroyed())cancel=shouldBlock(details,wc.getURL());
  }catch(_){}
  callback({cancel});
 });
 installed.add(ses);
}
module.exports={attachCleanNetworkGuard,shouldBlock};
