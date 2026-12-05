'use strict';
const fs=require('fs'),path=require('path');
async function check(win,root){
 const wc=win.webContents;if(win.isDestroyed()||new URL(wc.getURL()).origin!=='https://sk-serverlist.pages.dev')return;
 const report={at:new Date().toISOString(),actualClient:true};
 try{
 const r=await wc.executeJavaScript("(async function(){const root=document.documentElement;const badge=()=>Array.from(document.querySelectorAll('.clan-badge')).slice(0,30).map(e=>{const s=getComputedStyle(e);return {clan:s.getPropertyValue('--clan').trim(),ink:s.getPropertyValue('--sk-compat-clan-ink').trim(),color:s.color}});const b=document.getElementById('activePlayersToggle'),d=document.getElementById('playersSidebar');const result={theme:root.dataset.theme,palette:root.dataset.palette,roomCounts:(document.body.innerText.match(/\\b\\d+\\s+ROOMS?\\s*\\/\\s*(?:EUROPE|AMERICA|ASIA)/gi)||[]),reachable:!/Room sources are currently unreachable/i.test(document.body.innerText),badges:badge(),rules:document.getElementById('sk-clan-parity-rules')?.sheet?.cssRules.length||0,nativeCanvas:Function.prototype.toString.call(HTMLCanvasElement.prototype.getContext).includes('[native code]')};if(!b||!d)return result;if(!d.open)b.click();await new Promise(r=>setTimeout(r,400));const rect=d.getBoundingClientRect(),rows=d.querySelectorAll('.active-player-row');result.drawer={open:d.open,height:rect.height,viewport:innerHeight,rows:rows.length,scrollHeight:document.getElementById('playersSidebarList')?.scrollHeight,clientHeight:document.getElementById('playersSidebarList')?.clientHeight};return result})()");
 report.result=r;fs.writeFileSync(path.join(root,'quality-live.png'),(await wc.capturePage()).toPNG());
 }catch(e){report.error=e.name}
 fs.writeFileSync(path.join(root,'quality-live.json'),JSON.stringify(report,null,2));
}
module.exports={check};