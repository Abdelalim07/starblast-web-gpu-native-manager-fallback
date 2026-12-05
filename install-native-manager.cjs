'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const parent=path.resolve(__dirname,'..'),legacy=path.join(parent,'resources','app'),root=__dirname;
function copy(n,fn){const text=fs.readFileSync(path.join(legacy,n),'utf8');const out=fn?fn(text):text;fs.writeFileSync(path.join(root,n),out,'utf8')}
copy('userscript-core.js',s=>{
 const a=s.indexOf('function compiledCode('),z=s.indexOf('function recompile(',a);assert(a>=0&&z>a);
 s=s.slice(0,a)+
 "function compiledCode(r){if(!r.compilation||r.compilation.state!=='compiled')return null;try{const src=fs.readFileSync(source(r.id));if(digest(src)!==r.compilation.sourceHash)return null;return src.toString('utf8')}catch(e){return null}}\n"+
 "function compile(r){r.enabled=false;try{const src=fs.readFileSync(source(r.id));new (require('vm').Script)('(function(){\\n'+src.toString('utf8')+'\\n})');r.compilation={state:'compiled',sourceHash:digest(src)};}catch(e){r.compilation={state:'failed',reason:'Native V8 syntax validation failed'}}save(index,rows);return list()}\n"+s.slice(z);
 return s.replace("?'Compiled':","?'Native syntax passed':").replace('Compile this script successfully before enabling.','Validate the original source before enabling.').replace('Legacy parser rejected output','Native parser rejected source');
});
copy('userscript-manager.js',s=>s.replace('contextIsolation:false,sandbox:false','contextIsolation:true,sandbox:true').replace(/dialog\.showOpenDialog\(/g,'dialog.showOpenDialogSync(').replace(/dialog\.showMessageBox\(/g,'dialog.showMessageBoxSync(').replace("electron.shell.openItem(store.folder)","electron.shell.openPath(store.folder)").replace("manager.webContents.on('new-window',e=>e.preventDefault())","manager.webContents.setWindowOpenHandler(()=>({action:'deny'}))"));
copy('preload.js');
copy('manager-preload.js',s=>s.replace('Chromium 59 compilation: ','Chromium 100 native validation: ').replace("node('button','Recompile')","node('button','Validate source')").replace('Compiling locally...','Validating original source...').replace('Compilation finished.','Validation finished.'));
copy('manager.html',s=>s.replace('SK · GPU CLIENT','SK · ELECTRON 18').replace('Isolated document-start execution','Native JavaScript · Isolated document-start execution'));
const core=require('./userscript-core'),store=core.create(root),rows=JSON.parse(fs.readFileSync(path.join(parent,'Userscripts','index.json'),'utf8'));
if(store.list().length===0){rows.forEach(r=>store.importFile(path.join(parent,'Userscripts',r.id+'.user.js')))}
const result=store.list().map(r=>({name:r.meta.name,enabled:r.enabled,validation:r.compilation}));assert(result.every(r=>!r.enabled));console.log(JSON.stringify(result));
let main=fs.readFileSync(path.join(root,'main.js'),'utf8');
if(main.indexOf('let managerController;')<0){
 main=main.replace('let win;','let win;\nlet managerController;');
 main=main.replace("title:'Starblast GPU Electron 18 Trial',webPreferences:prefs()","title:'Starblast Web (GPU) — Electron 18',webPreferences:Object.assign(prefs(),{preload:path.join(root,'preload.js')})");
 main=main.replace("win.loadURL('https://starblast.io/');\n}","managerController=require('./userscript-manager')(root,()=>win);\nwin.loadURL('https://starblast.io/');\n}");
 main=main.replace("{label:'GPU test report',accelerator:'F6'","{label:'Userscript Manager',accelerator:'Ctrl+Shift+U',click:()=>managerController.open()},{label:'GPU test report',accelerator:'F6'");
 assert(main.indexOf("managerController=require('./userscript-manager')")>=0);fs.writeFileSync(path.join(root,'main.js'),main);
}