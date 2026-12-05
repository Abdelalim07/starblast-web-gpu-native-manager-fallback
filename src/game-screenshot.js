'use strict';
const {normalizeStarblastTarget}=require('./room-target');
function isRoom(raw){try{const u=new URL(raw);return u.origin==='https://starblast.io'&&u.pathname==='/'&&!u.search&&!!u.hash&&!!normalizeStarblastTarget(raw)}catch(_){return false}}
function create(win,clipboard){let busy=false;return async()=>{if(busy||win.isDestroyed())return {ok:false,reason:'Capture unavailable'};const wc=win.webContents,url=wc.getURL();if(!isRoom(url))return {ok:false,reason:'Open an active game room first.'};busy=true;
 try{const image=await wc.capturePage();if(win.isDestroyed()||wc.getURL()!==url||image.isEmpty())return {ok:false,reason:'Game view changed or empty.'};clipboard.writeImage(image);return {ok:true,size:image.getSize()}}catch(_){return {ok:false,reason:'Capture failed.'}}finally{busy=false}}}
module.exports={isRoom,create};