'use strict';const assert=require('assert'),fs=require('fs'),crypto=require('crypto'),{shouldBlock,attachCleanNetworkGuard}=require('./src/network-guard');
let n=0;function check(a,b,msg){assert.strictEqual(a,b,msg);n++}
const game='https://starblast.io/#2692@51.255.91.80:3017';
for(const host of ['google-analytics.com','www.google-analytics.com','analytics.google-analytics.com','googletagmanager.com','www.googletagmanager.com','doubleclick.net','stats.g.doubleclick.net','pagead2.googlesyndication.com','googlesyndication.com']){
 const details={url:'https://'+host+'/test',resourceType:'xhr',referrer:'https://starblast.io/'};
 check(shouldBlock(details,game),true,host);
 for(const source of ['https://sk-serverlist.pages.dev/','https://starblast.io/modding.html','https://discord.com/','https://starblast.io.evil.example/','https://evil.example/'])check(shouldBlock(details,source),false,source);
 for(const resourceType of ['webSocket','mainFrame','subFrame'])check(shouldBlock({...details,resourceType},game),false,resourceType);
 check(shouldBlock({...details,referrer:'https://starblast.io.evil.example/'},game),false,'spoofed referrer');
}
for(const host of ['discord.com','discordapp.com','hcaptcha.com','orbit-sync.netlify.app','relay.latruffhivernale.com','sk-serverlist.pages.dev','google-analytics.com.evil.example','starblast.io','51.255.91.80'])check(shouldBlock({url:'https://'+host+'/',resourceType:'xhr'},game),false,host);
let handler,count=0;const ses={webRequest:{onBeforeRequest(f,h){assert(f.urls.length===8);handler=h;count++}}};const wc={fromId:id=>id===1?{isDestroyed:()=>false,getURL:()=>game}:id===2?{isDestroyed:()=>false,getURL:()=> 'https://sk-serverlist.pages.dev/'}:null};attachCleanNetworkGuard(ses,wc);attachCleanNetworkGuard(ses,wc);check(count,1,'single attachment');
for(const id of [1,2,999]){let callbacks=0;handler({webContentsId:id,url:'https://www.google-analytics.com/test',resourceType:'xhr'},r=>{callbacks++;check(r.cancel,id===1,'scope')});check(callbacks,1,'single callback')}
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');for(const f of ['main.js','preload.js','package.json','src/gpu-and-flags.js','src/navigation.js','src/menu.js','src/window.js','src/preload/userscript-bridge.js'])check(hash(f),hash('backup-before-network-guard/'+f),f);
console.log('PASS '+n+' checks; no real tracker or auth requests sent');
