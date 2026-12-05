'use strict';
const fs=require('fs'),path=require('path'),keys=require('./keybindings');
const defaults=Object.freeze({startup:'play',profile:'balanced',notifications:false,themeParity:true,legacyCSS:true,fastStartup:true,restorePage:false,navCollapsed:false,keybindings:keys.defaults});
const routes=Object.freeze({play:'https://starblast.io/',radar:'https://sk-serverlist.pages.dev/',fleet:'https://sk-serverlist.pages.dev/fleet/',modding:'https://starblast.io/modding.html'});
function safePage(raw){try{const u=new URL(raw);for(const [k,v] of Object.entries(routes)){const x=new URL(v);if(u.origin===x.origin&&u.pathname===x.pathname&&!u.username&&!u.password&&!u.search&&!u.hash)return k}}catch(_){}return null}
function validate(input){const out={...defaults};if(!input||typeof input!=='object')return out;for(const k of Object.keys(defaults)){const v=input[k];if(typeof defaults[k]==='boolean'&&typeof v==='boolean')out[k]=v}if(Object.prototype.hasOwnProperty.call(routes,input.startup))out.startup=input.startup;if(['balanced','gaming','eco'].includes(input.profile))out.profile=input.profile;try{out.keybindings=keys.validate(input.keybindings||keys.defaults)}catch(_){}return out}
function create(root){const dir=path.join(root,'profile'),file=path.join(dir,'desktop-settings.json'),marker=path.join(dir,'desktop-recovery.json');let prefs={...defaults},previous=null,last='play';
 function read(f){try{if(fs.statSync(f).size>8192)return null;return JSON.parse(fs.readFileSync(f,'utf8'))}catch(_){return null}}
 function write(f,obj){fs.mkdirSync(dir,{recursive:true});const tmp=f+'.tmp';fs.writeFileSync(tmp,JSON.stringify(obj,null,2),{encoding:'utf8',mode:0o600});fs.renameSync(tmp,f)}
 prefs=validate(read(file));const r=read(marker);if(r&&Object.prototype.hasOwnProperty.call(routes,r.last))last=r.last;if(r&&r.clean===false)previous=last;
 function mark(clean){write(marker,{clean,last})}
 return {get:()=>({...prefs}),update(patch){if(Object.prototype.hasOwnProperty.call(patch,"keybindings"))keys.validate(patch.keybindings);const next=validate({...prefs,...patch});write(file,next);prefs=next;return {...prefs}},previous:()=>previous,last:()=>last,begin:()=>mark(false),end:()=>mark(true),record(raw){const key=safePage(raw);if(key&&key!==last){last=key;mark(false)}},startup(forceRadar){return forceRadar?'radar':prefs.restorePage&&!previous?last:prefs.startup}};
}
module.exports={defaults,routes,safePage,validate,create};