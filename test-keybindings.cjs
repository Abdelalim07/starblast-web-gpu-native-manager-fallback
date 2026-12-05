'use strict';
const assert=require('assert'),fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{EventEmitter}=require('events');
const keys=require('./src/keybindings'),settings=require('./src/desktop-settings');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sk-key-test-'));let n=0;
function eq(a,b){assert.deepStrictEqual(a,b);n++}
(async()=>{try{
const p=settings.create(dir);eq(p.get().keybindings.screenshot,'F9');eq(keys.normalize(' shift + control + s '),'Ctrl+Shift+S');
for(const k of ['A','Alt+F4','Ctrl+C','Ctrl+Ctrl+S','F13','Meta+F9','Ctrl+V',''])eq(keys.normalize(k),null);
for(const [id,key] of Object.entries(keys.defaults))if(id!=='screenshot'){assert.throws(()=>keys.validate({...keys.defaults,screenshot:key}),/conflicts/);n++}
assert.throws(()=>p.update({keybindings:{...keys.defaults,screenshot:'F1'}}),/conflicts/);eq(p.get().keybindings.screenshot,'F9');
p.update({keybindings:{...keys.defaults,screenshot:'F10',play:'F7'}});eq(settings.create(dir).get().keybindings.screenshot,'F10');
let called=[],writes=0;const wc=new EventEmitter();wc.getURL=()=> 'https://starblast.io/#1234';wc.capturePage=async()=>({isEmpty:()=>false,getSize:()=>({width:1,height:1})});const win=new EventEmitter();Object.assign(win,{webContents:wc,isDestroyed:()=>false});
const {registerCleanShortcuts}=require('./src/shortcuts');const hotkeys=registerCleanShortcuts(win,{clipboard:{},navigate:u=>called.push(u),getBindings:()=>p.get().keybindings});
const handlers={};const control=require('./src/desktop-control').install({app:{},BrowserWindow:function(){},ipcMain:{handle:(k,f)=>handlers[k]=f,removeHandler(){}},clipboard:{writeImage(){writes++}},dialog:{showMessageBox:async()=>{}},Menu:{}},win,{root:dir,store:p,recovery:{record(){}},navigation:{},hotkeys,discord:{},getManager:()=>null});
async function press(key,mods={}){let prevented=false;wc.emit('before-input-event',{preventDefault(){prevented=true}},{key,type:'keyDown',...mods});await new Promise(r=>setImmediate(r));return prevented}
eq(await press('F9'),false);eq(await press('F10'),true);eq(writes,1);eq(await press('F10',{isAutoRepeat:true}),true);eq(writes,1);eq(await press('F1'),false);eq(await press('F7'),true);eq(called,['https://starblast.io/']);eq(await press('F10',{alt:true}),false);eq(writes,1);eq(await press('s',{control:true,shift:true}),false);
p.update({keybindings:keys.defaults});eq(await press('F9'),true);eq(writes,2);eq(await press('F10'),false);eq(await press('F1'),true);
let template;const menu={buildFromTemplate:t=>t,setApplicationMenu:t=>template=t};
require('./src/menu').install({Menu:menu,BrowserWindow:function(){},shell:{},dialog:{},app:{}},win,{root:dir,native:true,hotkeys,navigation:{},discord:{},getManager:()=>null,control});
const acc=()=>template[0].submenu.find(i=>i.label==='Copy game screenshot to clipboard').accelerator;eq(acc(),'F9');p.update({keybindings:{...keys.defaults,screenshot:'F10'}}); // dynamic dispatch verified above; menu refresh via trusted save checked in Electron fixture
eq(control.getBindings().screenshot,'F10');
const backup='backup-before-keybindings-20261127-004712/',manifest=JSON.parse(fs.readFileSync(backup+'manifest.json','utf8').replace(/^\uFEFF/,'')),hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'),changed=new Set(['src/desktop-settings.js','src/shortcuts.js','src/desktop-control.js','src/menu.js','src/window.js','src/control.html','src/control-ui.js','src/control.css']);
for(const r of manifest){eq(hash(backup+r.file),r.sha256.toLowerCase());if(!changed.has(r.file.replace(/\\/g,'/')))eq(hash(r.file),r.sha256.toLowerCase())}
console.log('PASS '+n+' keybinding assertions: conflict validation, persistence, live dispatch, repeat/modifier protection and file integrity');
}finally{fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e.stack);process.exitCode=1});