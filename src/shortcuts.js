'use strict';
const {normalizeStarblastTarget}=require('./room-target');
const {modal}=require('./room-modal');
const bindings=require('./keybindings'),KEYS={play:'F1',radar:'F2',modding:'F3',join:'F4',reload:'F5',fullscreen:'F11'};
function registerCleanShortcuts(win,{clipboard,navigate,openServerlist,onError,getBindings=()=>bindings.defaults}){
 const wc=win.webContents;let pending=false;
 async function joinRoom(){
 if(pending||win.isDestroyed())return;pending=true;
 try{const text=normalizeStarblastTarget(clipboard.readText())||'';const raw=await wc.executeJavaScript('('+modal.toString()+')('+JSON.stringify(text)+',('+normalizeStarblastTarget.toString()+'))',true);const target=normalizeStarblastTarget(raw);if(target)await navigate(target)}catch(e){if(onError)onError(e)}finally{pending=false}
 }
 function run(key){if(win.isDestroyed())return;try{let result;
 switch(key){case 'F1':result=navigate('https://starblast.io/');break;case 'F2':result=openServerlist();break;case 'F3':result=navigate('https://starblast.io/modding.html');break;case 'F4':result=joinRoom();break;case 'F5':wc.reloadIgnoringCache();break;case 'F11':win.setFullScreen(!win.isFullScreen());break;default:return false}
 if(result&&typeof result.catch==='function')result.catch(e=>{if(onError)onError(e)});return true}catch(e){if(onError)onError(e);return true}}
 wc.on('before-input-event',(event,input)=>{if(input.type==='keyDown'&&pending&&['Escape','Enter','Return'].includes(input.key)){event.preventDefault();if(!input.isAutoRepeat){const action=input.key==='Escape'?'button[type=button]':'button[type=submit]';wc.executeJavaScript('(function(){const h=document.getElementById("sk-room-join-dialog-v1");const b=h&&h.shadowRoot&&h.shadowRoot.querySelector('+JSON.stringify(action)+');if(b)b.click()})()').catch(()=>{})}return}if(input.type!=='keyDown')return;const key=bindings.fromInput(input),map=getBindings();const action=Object.keys(KEYS).find(id=>map[id]===key);if(!action)return;event.preventDefault();if(!input.isAutoRepeat)run(KEYS[action])});
 return {run,joinRoom};
}
module.exports={registerCleanShortcuts,normalizeStarblastTarget};
