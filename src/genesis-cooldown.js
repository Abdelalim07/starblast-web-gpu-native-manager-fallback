'use strict';
const fs=require('fs'),path=require('path');
const backends=new Map([['orbit-sync.netlify.app','/.netlify/functions/'],['relay.latruffhivernale.com','/fn/']]);
const endpoints=new Set(['auth-device','auth-poll','sync']);
function identify(raw){try{const u=new URL(raw),prefix=backends.get(u.hostname);if(u.protocol!=='https:'||u.username||u.password||u.port||!prefix||!u.pathname.startsWith(prefix))return null;const endpoint=u.pathname.slice(prefix.length);return endpoints.has(endpoint)?{host:u.hostname,endpoint}:null}catch(_){return null}}
function retryDelay(value,now=Date.now()){
 const s=String(value??'').trim();
 if(/^\d+$/.test(s)){const n=Number(s);if(Number.isSafeInteger(n)&&n<=Number.MAX_SAFE_INTEGER/1000)return Math.max(1000,n*1000)}
 if(s){const t=Date.parse(s);if(Number.isFinite(t))return Math.max(1000,t-now)}
 return 60000;
}
function create(root,{now=Date.now,persist=true}={}){
 const file=path.join(root,'profile','genesis-rate-limit.json'),events=[];let until=0;
 if(persist)try{const x=JSON.parse(fs.readFileSync(file,'utf8'));if(Number.isSafeInteger(x.until)&&x.until>now())until=x.until}catch(_){}
 function note(row){events.push({at:new Date(now()).toISOString(),...row});if(events.length>64)events.shift()}
 function check(raw){const target=identify(raw);if(!target||now()>=until)return null;const seconds=Math.ceil((until-now())/1000);note({...target,event:'local-cooldown',retryAfterSeconds:seconds});return {error:'GENESIS request paused locally after server rate limit.',retryAfterSeconds:seconds}}
 function observe(raw,status,retryAfter,method){const target=identify(raw);if(!target)return;const row={...target,event:'http-response',status,method:['GET','POST','HEAD'].includes(method)?method:'other'};
 if(status===429){const delay=retryDelay(retryAfter,now());until=Math.max(until,now()+delay);row.retryAfterSeconds=Math.ceil((until-now())/1000);if(persist)try{fs.writeFileSync(file,JSON.stringify({until,observedAt:now(),host:target.host,endpoint:target.endpoint,status:429}),{encoding:'utf8',mode:0o600})}catch(_){}}
 note(row);}
 return {check,observe,snapshot:()=>events.slice(),remaining:()=>Math.max(0,Math.ceil((until-now())/1000))};
}
module.exports={identify,retryDelay,create};