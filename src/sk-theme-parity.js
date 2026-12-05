'use strict';
function installThemeParity(){
 if(window.top!==window||location.origin!=='https://sk-serverlist.pages.dev'||CSS.supports('color','color-mix(in srgb, red, blue)'))return;
 const root=document.documentElement;if(!root||root.dataset.skColorParity)return;
 const owned=new Map(),clanOwned=new WeakMap(),memo=new Map(),clanCache=new Map();
 const selector='.clan-badge[style],.clan-names[style],.distribution > div[style]';
 const names=('accent-strong accent-soft art-halo sk2-edge sk2-edge-soft sk2-metal sk2-metal-deep sk2-metal-hi sk2-accent-halo sk2-glow-sm v-raised v-inset v-border v-flair v-halo v-hero-2 royal-glow sk-logo-halo sk-logo-orbit sk-motion-accent sk-motion-soft sk-motion-line sk-banner-ink sk-panel-edge sk-raised sk-soft-surface sk-frame sk-frame-active sk-frame-hover sk-surface-card sk-surface-room sk-surface-input sk-focus-ring sk-glass-edge accent-border storm-panel storm-input-line storm-line storm-surface').split(' ').map(n=>'--'+n);
 const probe=document.createElement('span');probe.hidden=true;root.appendChild(probe);
 function split(s){let depth=0,start=0,a=[];for(let i=0;i<s.length;i++){if(s[i]==='(')depth++;if(s[i]===')')depth--;if(s[i]===','&&!depth){a.push(s.slice(start,i).trim());start=i+1}}a.push(s.slice(start).trim());return a}
 function color(s){s=s.trim().toLowerCase();if(memo.has(s))return memo.get(s);let v=null;if(s==='transparent')v=[0,0,0,0];else if(/^#[0-9a-f]{3,8}$/.test(s)){let h=s.slice(1);if(h.length===3||h.length===4)h=h.split('').map(c=>c+c).join('');if(h.length===6||h.length===8)v=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),h.length===8?parseInt(h.slice(6),16)/255:1]}
 if(!v){probe.style.color='';probe.style.color=s;if(probe.style.color){const m=getComputedStyle(probe).color.match(/^rgba?\((.+)\)$/);if(m){const a=m[1].split(',').map(Number);if(a.length>=3&&a.every(Number.isFinite))v=[a[0],a[1],a[2],a.length===4?a[3]:1]}}}if(memo.size>512)memo.clear();memo.set(s,v);return v}
 function mix(a,b,p,q){if(!a||!b||p<0||q<0||p+q<=0)return null;const total=p+q,alpha=(a[3]*p+b[3]*q)/total,aa=alpha*Math.min(1,total/100),den=a[3]*p+b[3]*q;const rgb=den?a.slice(0,3).map((x,i)=>Math.round((x*a[3]*p+b[i]*b[3]*q)/den)):[0,0,0];return 'rgba('+rgb.join(',')+','+Number(aa.toFixed(5))+')'}
 function pair(a,b,p){return mix(color(a),color(b),p,100-p)}
 function resolve(s){let iterations=0;while(s.includes('color-mix(')&&iterations++<30){const start=s.lastIndexOf('color-mix(');let end=start+10,depth=1;for(;end<s.length&&depth;end++){if(s[end]==='(')depth++;if(s[end]===')')depth--}if(depth)return null;const a=split(s.slice(start+10,end-1));if(a.length!==3||a[0]!=='in srgb')return null;const parts=a.slice(1).map(x=>{const m=x.match(/^(.*?)\s+([0-9.]+)%$/);return m?[m[1],Number(m[2])]:[x,null]});let p=parts[0][1],q=parts[1][1];if(p===null&&q===null)p=q=50;else if(p===null)p=100-q;else if(q===null)q=100-p;const replacement=mix(color(parts[0][0]),color(parts[1][0]),p,q);if(!replacement)return null;s=s.slice(0,start)+replacement+s.slice(end)}return s.includes('color-mix(')?null:s}
 function set(name,value){if(!value)return;owned.set(name,{before:root.style.getPropertyValue(name),priority:root.style.getPropertyPriority(name),value});root.style.setProperty(name,value,'important')}
 function restore(){for(const [n,r] of owned){if(root.style.getPropertyValue(n)!==r.value)continue;if(r.before)root.style.setProperty(n,r.before,r.priority);else root.style.removeProperty(n)}owned.clear()}
 let themeObserver,domObserver,scheduled=false,full=false,pending=new Set(),theme='';
 function clanValues(c){
  if(clanCache.has(c))return clanCache.get(c);
  if(!color(c))return null;
  const vals={'--sk-compat-clan-ink':pair(c,dark?'#d7edff':'#0b1a33',dark?32:50),'--sk-compat-clan-bg':pair(c,dark?surface:'#fff',dark?10:14),'--sk-compat-clan-border':pair(c,dark?'#617b96':'#8796ad',dark?35:70),'--sk-compat-score':pair(c,'#1b2c4d',75)};
  if(clanCache.size>=512)clanCache.clear();clanCache.set(c,vals);return vals;
 }
 // Reusable CSS rules survive the website's keyed DOM updates.
 const rules=new Map(),sheet=document.createElement('style');sheet.id='sk-clan-parity-rules';(document.head||root).appendChild(sheet);
 let dark=false,surface='',rulesDirty=false;
 function declarationFor(el){
  const c=el.style.getPropertyValue('--clan').trim(),inline=el.getAttribute('style')||'';
  const m=inline.match(/(?:^|;)\s*(--clan\s*:\s*[^;]+?)(?=;|$)/);
  return {c,literal:m&&m[1]};
 }
 function applyClan(el){
  if(!el.isConnected)return;
  const {c,literal}=declarationFor(el),vals=clanValues(c);if(!vals)return;
  if(literal&&/^#[0-9a-f]{3,8}$/i.test(c)&&!literal.includes('!important')&&sheet.sheet&&(rules.has(literal)||rules.size<512)){
   if(!rules.has(literal)){rules.set(literal,c);rulesDirty=true}
   return;
  }
  const key=theme+'|'+c;
  if(clanOwned.get(el)===key&&Object.keys(vals).every(n=>el.style.getPropertyValue(n)===vals[n]))return;
  clanOwned.set(el,key);
  for(const n in vals)if(vals[n]&&el.style.getPropertyValue(n)!==vals[n])el.style.setProperty(n,vals[n]);
 }
 function updateRules(){
  if(!rulesDirty)return;rulesDirty=false;
  const css=[];
  for(const [literal,c] of rules){const vals=clanValues(c);if(!vals)continue;
   const selectors=['[style$='+JSON.stringify(literal)+']','[style*='+JSON.stringify(literal+';')+']'];
   css.push(':root[data-sk-color-parity="active"] :is(.clan-badge,.clan-names,.distribution > div):is('+selectors.join(',')+'){'+Object.entries(vals).filter(x=>x[1]).map(([n,v])=>n+':'+v).join(';')+'}');
  }
  sheet.textContent=css.join('\n');
 }
 function observeTheme(){themeObserver.observe(root,{attributes:true,attributeFilter:['data-theme','data-palette','data-custom-color','class','style','data-appearance']})}
 function refresh(){scheduled=false;if(full){full=false;themeObserver.disconnect();restore();const s=getComputedStyle(root),raw=new Map(names.map(n=>[n,s.getPropertyValue(n).trim()]));for(const [n,v] of raw){if(v.includes('color-mix(')){const result=resolve(v);if(result)set(n,result)}}const st=getComputedStyle(root),read=n=>st.getPropertyValue(n).trim();const extra={'--sk-compat-selected-bg':pair(read('--sk-surface-room'),read('--accent-soft'),93),'--sk-compat-selected-line':pair(read('--accent'),'transparent',64),'--sk-compat-selected-filter':pair(read('--accent'),read('--line'),43),'--sk-compat-star-border':pair(read('--accent'),read('--line'),42),'--sk-compat-ally-border':pair(read('--ok'),read('--sk-frame'),24),'--sk-compat-enemy-border':pair(read('--danger'),read('--sk-frame'),24)};for(const n in extra)set(n,extra[n]);dark=root.dataset.theme==='dark';surface=read('--surface');clanCache.clear();rulesDirty=true;theme=[root.dataset.theme,surface,read('--accent')].join('|');root.dataset.skColorParity='active';observeTheme();document.querySelectorAll(selector).forEach(e=>pending.add(e))}
 const batch=pending;pending=new Set();for(const e of batch)applyClan(e);updateRules()}
 function queue(all){if(all)full=true;if(!scheduled){scheduled=true;setTimeout(refresh,30)}}
 themeObserver=new MutationObserver(()=>queue(true));observeTheme();
 domObserver=new MutationObserver(records=>{for(const r of records){if(r.type==='attributes'){if(r.target.matches(selector)){const {c,literal}=declarationFor(r.target);if(!literal||!rules.has(literal)||!/^#[0-9a-f]{3,8}$/i.test(c))pending.add(r.target)}continue}for(const n of r.addedNodes){if(n.nodeType!==1||n===sheet||sheet.contains(n))continue;if(n.matches(selector))pending.add(n);n.querySelectorAll(selector).forEach(e=>pending.add(e))}}if(pending.size)queue(false)});
 domObserver.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});
 queue(true);window.addEventListener('load',()=>queue(true),{once:true});
}
module.exports={installThemeParity};