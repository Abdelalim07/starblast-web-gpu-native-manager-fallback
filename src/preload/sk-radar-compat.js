// Only for the exact SK Radar origin; no existing browser methods replaced.
(function(){
 if(window.top!==window||location.origin!=='https://sk-serverlist.pages.dev')return;
 const source=function(){
  if(location.origin!=='https://sk-serverlist.pages.dev'||window.top!==window)return;
  const A=AbortSignal,C=AbortController;
  if(typeof A.timeout!=='function')Object.defineProperty(A,'timeout',{configurable:true,writable:true,value:function(ms){
   ms=Number(ms);if(!Number.isFinite(ms)||ms<0||ms>2147483647)throw new RangeError('Invalid timeout');
   const c=new C();setTimeout(()=>c.abort(new DOMException('The operation timed out.','TimeoutError')),Math.floor(ms));return c.signal;
  }});
  if(typeof A.any!=='function')Object.defineProperty(A,'any',{configurable:true,writable:true,value:function(signals){
   const list=Array.from(signals),c=new C(),listeners=[];
   function clean(){for(const [s,f] of listeners)s.removeEventListener('abort',f);listeners.length=0}
   for(const s of list)if(!(s instanceof A))throw new TypeError('Expected AbortSignal');
   const already=list.find(s=>s.aborted);if(already){c.abort(already.reason);return c.signal}
   for(const s of new Set(list)){const f=()=>{clean();c.abort(s.reason)};listeners.push([s,f]);s.addEventListener('abort',f,{once:true})}
   return c.signal;
  }});
 };
 require('electron').webFrame.executeJavaScript('('+source.toString()+')()').catch(()=>{});
})();
