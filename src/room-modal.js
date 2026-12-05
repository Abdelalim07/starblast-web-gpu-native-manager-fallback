'use strict';
function modal(prefill,normalize){
 return new Promise(resolve=>{
 const id='sk-room-join-dialog-v1';if(document.getElementById(id)){resolve(null);return}
 const old=document.activeElement,host=document.createElement('div');host.id=id;
 Object.assign(host.style,{position:'fixed',inset:'0',zIndex:'2147483647',display:'block',pointerEvents:'auto',isolation:'isolate'});
 const root=host.attachShadow({mode:'open'}),css=document.createElement('style');
 css.textContent=':host{font:14px system-ui,sans-serif;color:#edf4ff}*{box-sizing:border-box}.shade{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(5,10,19,.72);padding:20px}.panel{width:min(440px,100%);background:#111c2d;border:1px solid #405371;border-radius:14px;padding:24px;box-shadow:0 12px 40px #0009}h2{font-size:20px;margin:0 0 8px}p{color:#a5b5cb;line-height:1.5;margin:0 0 18px}label{display:block;margin-bottom:7px;font-weight:600}input{width:100%;padding:12px;border:1px solid #536985;background:#091321;color:white;border-radius:8px;font:16px system-ui;outline:none}input:focus{border-color:#76baff}button{padding:10px 20px;border-radius:8px;border:1px solid #536985;background:#24344a;color:white;font-weight:600;cursor:pointer}button[type=submit]{background:#2465a8;border-color:#579ce1}.actions{display:flex;justify-content:flex-end;gap:10px;margin-top:18px}.error{color:#ffb1a5;margin-top:8px;min-height:18px;font-size:12px}';
 root.appendChild(css);
 const shade=document.createElement('div');shade.className='shade';
 const form=document.createElement('form');form.className='panel';form.setAttribute('role','dialog');form.setAttribute('aria-modal','true');form.setAttribute('aria-label','Join Starblast room');
 const h=document.createElement('h2');h.textContent='Join a room';const p=document.createElement('p');p.textContent='Paste a Starblast link or room code, including direct-connect @host:port links.';
 const label=document.createElement('label');label.textContent='Room link or code';label.htmlFor='room-code';
 const field=document.createElement('input');field.id='room-code';field.type='text';field.autocomplete='off';field.spellcheck=false;field.maxLength=512;field.placeholder='#2692@51.255.91.80:3017';field.value=prefill||'';
 const err=document.createElement('div');err.className='error';err.setAttribute('aria-live','polite');
 const actions=document.createElement('div');actions.className='actions';
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';
 const join=document.createElement('button');join.type='submit';join.textContent='Join';
 actions.append(cancel,join);form.append(h,p,label,field,err,actions);shade.append(form);root.append(shade);
 let closed=false;function finish(value){if(closed)return;closed=true;host.remove();try{if(old&&old.focus)old.focus()}catch(e){}resolve(value)}

 function submit(){const target=normalize(field.value);if(!target){err.textContent='Enter a valid Starblast room link or code (including @host:port).';field.focus();return}finish(target)}form.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();submit()});
 cancel.addEventListener('click',()=>finish(null));shade.addEventListener('click',e=>{if(e.target===shade)finish(null)});
 root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();finish(null)}else if(e.key==='Enter'&&root.activeElement===field){e.preventDefault();submit()}else if(e.key==='Tab'){const a=[field,cancel,join],i=a.indexOf(root.activeElement);e.preventDefault();a[(i+(e.shiftKey?2:1))%3].focus()}});
 root.addEventListener('keyup',e=>e.stopPropagation());root.addEventListener('pointerdown',e=>e.stopPropagation());root.addEventListener('click',e=>e.stopPropagation());
 (document.body||document.documentElement).append(host);field.focus();field.select();
 });
}
module.exports={modal};
