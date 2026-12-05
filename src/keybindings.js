'use strict';
const defaults=Object.freeze({play:'F1',radar:'F2',modding:'F3',join:'F4',reload:'F5',gpu:'F6',quit:'F8',screenshot:'F9',fullscreen:'F11',devtools:'F12',userscripts:'Ctrl+Shift+U',discord:'Ctrl+Shift+D',fleet:'Ctrl+Shift+F',palette:'Ctrl+K'});
const labels=Object.freeze({play:'Play Starblast',radar:'SK Radar',modding:'Modding',join:'Join room',reload:'Reload',gpu:'GPU report',quit:'Quit match',screenshot:'Copy game screenshot',fullscreen:'Fullscreen',devtools:'Developer tools',userscripts:'Userscript Manager',discord:'Discord',fleet:'Fleet Tools',palette:'Control center'});
function normalize(raw){
 if(typeof raw!=='string'||raw.length>40)return null;
 const parts=raw.trim().toUpperCase().split('+').map(s=>s.trim()),key=parts.pop(),mods=new Set(parts.map(x=>x==='CONTROL'?'CTRL':x));
 if(mods.size!==parts.length||parts.some(x=>!['CTRL','CONTROL','SHIFT'].includes(x)))return null;
 const ctrl=mods.has('CTRL'),shift=mods.has('SHIFT'),fn=/^F(?:[1-9]|1[0-2])$/.test(key);
 if(!fn&&!(ctrl&&/^[A-Z0-9]$/.test(key)))return null;
 if(!fn&&ctrl&&!shift&&'ACVXZYSFRPWTNLOH'.includes(key))return null;
 return (ctrl?'Ctrl+':'')+(shift?'Shift+':'')+key;
}
function validate(input){if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid keybindings');const out={},seen=new Map();
 for(const id of Object.keys(defaults)){const key=normalize(Object.prototype.hasOwnProperty.call(input,id)?input[id]:defaults[id]);if(!key)throw Error('Unsupported shortcut: '+labels[id]);if(seen.has(key))throw Error(key+' conflicts with '+labels[seen.get(key)]+' and '+labels[id]);seen.set(key,id);out[id]=key}
 return out;
}
function fromInput(input){if(input.alt||input.meta)return null;return normalize((input.control?'Ctrl+':'')+(input.shift?'Shift+':'')+String(input.key))}
module.exports={defaults,labels,normalize,validate,fromInput};