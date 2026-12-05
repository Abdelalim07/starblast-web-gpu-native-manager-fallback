'use strict';
const domains=['google-analytics.com','googletagmanager.com','doubleclick.net','googlesyndication.com'];
const protectedDomains=['discord.com','discordapp.com','hcaptcha.com','orbit-sync.netlify.app','relay.latruffhivernale.com','sk-serverlist.pages.dev'];
function matches(host,domains){return domains.some(d=>host===d||host.endsWith('.'+d))}
function shouldBlock(details,source){
 try{const u=new URL(details.url),p=new URL(source);return ['http:','https:'].includes(u.protocol)&&p.origin==='https://starblast.io'&&p.pathname==='/'&&details.resourceType!=='mainFrame'&&details.resourceType!=='webSocket'&&!matches(u.hostname,protectedDomains)&&matches(u.hostname,domains)}catch(e){return false}
}
function install(ses,webContents){
 const urls=domains.flatMap(d=>['*://'+d+'/*','*://*.'+d+'/*']);
 ses.webRequest.onBeforeRequest({urls},(details,callback)=>{let cancel=false;try{const wc=Number.isInteger(details.webContentsId)?webContents.fromId(details.webContentsId):null;if(wc&&!wc.isDestroyed())cancel=shouldBlock(details,wc.getURL())}catch(e){}callback({cancel})});
}
module.exports={install,shouldBlock};
