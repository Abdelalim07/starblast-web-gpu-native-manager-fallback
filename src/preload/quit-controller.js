'use strict';
(function(){
 if(window!==window.top||location.protocol!=='https:'||location.hostname!=='starblast.io')return;
 const guard=Symbol.for('sk.native.quit.once');if(window[guard])return;Object.defineProperty(window,guard,{value:true});
 const ipc=require('electron').ipcRenderer, selector='button,[role="button"],a,input[type="button"],input[type="submit"]';
 function label(e){return String(e.value||e.innerText||e.textContent||'').trim().replace(/\s+/g,' ')}
 function isQuit(e){return !!e&&/^QUIT(?:\s*\(\d+\))?$/i.test(label(e))}
 function visible(e){const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&!e.disabled&&e.getAttribute('aria-disabled')!=='true'}
 function inside(e,x,y){const r=e.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom}
 function quitControls(){return Array.from(document.querySelectorAll(selector)).filter(e=>isQuit(e)&&visible(e))}
 function describe(e){return e?{tag:e.tagName,role:e.getAttribute('role')||null,pointerEvents:getComputedStyle(e).pointerEvents,containsInteractive:!!e.querySelector(selector),ariaHidden:e.getAttribute('aria-hidden')==='true'}:null}
 function inspect(){return quitControls().map(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,z=document.elementFromPoint(x,y);return {label:'QUIT',x:Math.round(x),y:Math.round(y),hit:!!z&&(z===e||e.contains(z)),blocker:describe(z),target:describe(e)}})}
 function decorative(e,quit){if(!e||e===quit||e.contains(quit)||quit.contains(e))return false;const s=getComputedStyle(e);return e.getAttribute('aria-hidden')==='true'&&!e.matches(selector+',dialog,[role="dialog"],input,textarea,select,[contenteditable]')&&!e.querySelector(selector+',dialog,[role="dialog"],input,textarea,select,[contenteditable]')&&!e.closest(selector+',dialog,[role="dialog"],[aria-modal="true"]')&&(s.position==='fixed'||s.position==='absolute')&&(s.opacity==='0'||s.backgroundColor==='rgba(0, 0, 0, 0)')&&!String(e.textContent||'').trim()}
 const adjusted=new Map();function restore(z,v){if(v.old)z.style.setProperty('pointer-events',v.old,v.priority);else z.style.removeProperty('pointer-events');adjusted.delete(z)}
function fix(){const reports=[],controls=quitControls();for(const [z,v] of adjusted){if(!controls.includes(v.target)||!decorative(z,v.target))restore(z,v)}for(const e of controls){const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;let z=document.elementFromPoint(x,y);const before=!!z&&(z===e||e.contains(z));let changed=false;if(!before&&decorative(z,e)){const old=z.style.getPropertyValue('pointer-events'),priority=z.style.getPropertyPriority('pointer-events');z.style.setProperty('pointer-events','none','important');const hit=document.elementFromPoint(x,y);if(hit&&(hit===e||e.contains(hit))){changed=true;adjusted.set(z,{old,priority,target:e});z=hit}else{if(old)z.style.setProperty('pointer-events',old,priority);else z.style.removeProperty('pointer-events')}}reports.push({label:'QUIT',before,after:!!z&&(z===e||e.contains(z)),changed,blocker:describe(z)})}return reports}
 let last='',timer=null;function audit(){if(timer)return;timer=setTimeout(()=>{timer=null;if(!location.hash)return;const result=fix();if(!result.length)return;const key=JSON.stringify(result);if(key!==last){last=key;ipc.send('sk-quit:audit',result)}},750)}
 document.addEventListener('click',event=>{
   if(!event.isTrusted||!location.hash)return;
   const target=event.target instanceof Element?event.target.closest(selector):null;
   if(!isQuit(target)||!visible(target))return;
   const before=location.href;setTimeout(()=>{if(location.href===before&&document.contains(target)&&visible(target))ipc.send('sk-quit:exit');},650);
 },true);
 function start(){audit();setInterval(()=>{if(location.hash||adjusted.size)audit()},1500);document.addEventListener('visibilitychange',audit);window.addEventListener('hashchange',audit)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 // Private isolated-world test API, not exported to the page.
 if(typeof module!=='undefined'&&module.exports)module.exports={inspect,fix};
})();
