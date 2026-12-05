'use strict';
const fs=require('fs'),assert=require('assert'),vm=require('vm'),crypto=require('crypto');
const backup='backup-before-keybindings-20261127-004712/',manifest=JSON.parse(fs.readFileSync(backup+'manifest.json','utf8').replace(/^\uFEFF/,''));
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
for(const x of manifest){assert.equal(hash(backup+x.file),x.sha256.toLowerCase());assert.equal(hash(x.file),x.sha256.toLowerCase())}
const files={};
function edit(f,fn){const old=fs.readFileSync(f,'utf8'),s=fn(old);assert.notEqual(s,old,f);if(f.endsWith('.js'))new vm.Script(s,{filename:f});files[f]=s}
function sub(s,a,b){assert(s.includes(a),a);return s.replace(a,b)}
edit('src/desktop-settings.js',s=>{
 s=sub(s,"const fs=require('fs'),path=require('path');","const fs=require('fs'),path=require('path'),keys=require('./keybindings');");
 s=sub(s,'navCollapsed:false});','navCollapsed:false,keybindings:keys.defaults});');
 s=sub(s,"if(['balanced','gaming','eco'].includes(input.profile))out.profile=input.profile;return out","if(['balanced','gaming','eco'].includes(input.profile))out.profile=input.profile;try{out.keybindings=keys.validate(input.keybindings||keys.defaults)}catch(_){}return out");
 s=sub(s,'const next=validate({...prefs,...patch});','if(Object.prototype.hasOwnProperty.call(patch,"keybindings"))keys.validate(patch.keybindings);const next=validate({...prefs,...patch});');
 return s;
});
edit('src/shortcuts.js',s=>{
 s=sub(s,"const KEYS=new Set(['F1','F2','F3','F4','F5','F11']);","const bindings=require('./keybindings'),KEYS={play:'F1',radar:'F2',modding:'F3',join:'F4',reload:'F5',fullscreen:'F11'};");
 s=sub(s,'openServerlist,onError})','openServerlist,onError,getBindings=()=>bindings.defaults})');
 s=sub(s,"if(input.type!=='keyDown'||!KEYS.has(input.key)||input.control||input.alt||input.meta||input.shift)return;event.preventDefault();if(!input.isAutoRepeat)run(input.key)","if(input.type!=='keyDown')return;const key=bindings.fromInput(input),map=getBindings();const action=Object.keys(KEYS).find(id=>map[id]===key);if(!action)return;event.preventDefault();if(!input.isAutoRepeat)run(KEYS[action])");
 return s;
});
edit('src/desktop-control.js',s=>{
 s=sub(s,"const {create:isCapture}=require('./game-screenshot');","const {create:isCapture}=require('./game-screenshot'),keys=require('./keybindings');");
 s=sub(s,"let child=null;","let child=null,refreshMenu=()=>{};");
 s=sub(s,"['screenshot','Copy game screenshot','Ctrl+Shift+S']","['screenshot','Copy game screenshot','F9']");
 s=sub(s,"if(action==='state')return {settings:store.get(),commands,recovery:recovery.snapshot()};","if(action==='state'){const settings=store.get();return {settings,commands:commands.map(([id,label,key])=>[id,label,settings.keybindings[id]||key]),keyLabels:keys.labels,keyDefaults:keys.defaults,recovery:recovery.snapshot()}}");
 s=sub(s,"const p=store.update(arg);return p","if(Object.prototype.hasOwnProperty.call(arg,'keybindings')){try{keys.validate(arg.keybindings)}catch(e){return {keybindingError:e.message}}}const p=store.update(arg);if(Object.prototype.hasOwnProperty.call(arg,'keybindings'))refreshMenu();return p");
 s=sub(s,"if(i.type!=='keyDown'||!i.control||i.alt||i.meta)return;const k=String(i.key).toLowerCase();if((k==='k'&&!i.shift)||(k==='s'&&i.shift)){e.preventDefault();if(i.isAutoRepeat)return;if(k==='k')open();else screenshot().catch(()=>{})}","if(i.type!=='keyDown')return;const k=keys.fromInput(i),map=store.get().keybindings;if(k===map.palette||k===map.screenshot){e.preventDefault();if(i.isAutoRepeat)return;if(k===map.palette)open();else screenshot().catch(()=>{})}");
 s=sub(s,'return {open,screenshot,run,diagnostics};','return {open,screenshot,run,diagnostics,getBindings:()=>store.get().keybindings,setMenuRefresh:fn=>{refreshMenu=fn}};');
 return s;
});
edit('src/menu.js',s=>{
 s=sub(s,"const item=(label,key)=>({label,accelerator:key,click:()=>hotkeys.run(key)});","const item=(label,key,id)=>({label,accelerator:control.getBindings()[id],click:()=>hotkeys.run(key)});");
 s=sub(s,"Menu.setApplicationMenu(Menu.buildFromTemplate(","function refresh(){const keys=control.getBindings();Menu.setApplicationMenu(Menu.buildFromTemplate(");
 for(const [k,id] of Object.entries({'Ctrl+K':'palette','Ctrl+Shift+S':'screenshot','Ctrl+Shift+F':'fleet','Ctrl+Shift+D':'discord','F8':'quit','Ctrl+Shift+U':'userscripts','F6':'gpu','F12':'devtools'}))s=sub(s,"accelerator:'"+k+"'","accelerator:keys."+id);
 for(const [label,k,id] of [['Play','F1','play'],['SK Serverlist','F2','radar'],['Modding','F3','modding'],['Paste / join room','F4','join'],['Reload','F5','reload'],['Fullscreen','F11','fullscreen']])s=sub(s,"item('"+label+"','"+k+"')","item('"+label+"','"+k+"','"+id+"')");
 s=sub(s,"}]}]));","}]}]));}control.setMenuRefresh(refresh);refresh();");
 return s;
});
edit('src/window.js',s=>sub(s,"onError:()=>recovery.record('shortcut-failed','navigation')","getBindings:()=>store.get().keybindings,onError:()=>recovery.record('shortcut-failed','navigation')"));
edit('src/control.html',s=>{
 s=sub(s,'</form></div><div id="diagnostics"','</form><hr><h2>Custom Keybindings</h2><p>Use F1–F12 or supported Ctrl/Shift combinations. Conflicts are rejected before saving. Changes apply immediately.</p><form id="keyform"><div id="keyfields"></div><button type="submit">Save shortcuts</button> <button type="button" id="resetkeys">Reset to defaults</button><p id="keystatus" role="status" aria-live="polite"></p></form></div><div id="diagnostics"');
 s=sub(s,'Ctrl+K · Open control center  |  Ctrl+Shift+S · Copy game screenshot  |  Esc · Close','<span id="shortcutfooter"></span> · Esc · Close');
 return s;
});
edit('src/control-ui.js',s=>{
 s=sub(s,"function collapsed(value)","function keyFields(){const list=$('keyfields');list.replaceChildren();for(const [id,label] of Object.entries(state.keyLabels)){const row=document.createElement('label'),input=document.createElement('input');row.textContent=label;input.name=id;input.value=state.settings.keybindings[id];input.maxLength=40;input.autocomplete='off';input.spellcheck=false;row.append(input);list.append(row)}$('shortcutfooter').textContent=state.settings.keybindings.palette+' · Control center | '+state.settings.keybindings.screenshot+' · Copy screenshot'}\nfunction collapsed(value)");
 s=sub(s,"render();show('commands')","keyFields();render();show('commands')");
 s+="\n$('keyform').addEventListener('submit',async e=>{e.preventDefault();const p={};for(const el of e.target.elements)if(el.name)p[el.name]=el.value;try{const result=await api.save({keybindings:p});if(result.keybindingError){$('keystatus').textContent=result.keybindingError;return}state=await api.state();keyFields();render();$('keystatus').textContent='Shortcuts saved. Active immediately.'}catch(_){$('keystatus').textContent='Could not save shortcuts.'}});\n$('resetkeys').addEventListener('click',()=>{for(const [id,key] of Object.entries(state.keyDefaults))$('keyform').elements.namedItem(id).value=key;$('keystatus').textContent='Defaults restored in form. Save shortcuts to apply.'});\n";
 return s;
});
edit('src/control.css',s=>s+"\n#keyfields{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px}#keyfields label{margin:0}#keyfields input{margin:4px 0 8px}#keystatus{min-height:22px}hr{border:0;border-top:1px solid #34506b;margin:20px 0}\n");
for(const [f,s] of Object.entries(files))fs.writeFileSync(f,s);console.log('KEYBINDINGS_INSTALLED '+Object.keys(files).length);
