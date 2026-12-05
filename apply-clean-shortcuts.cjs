'use strict';
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const source=fs.readFileSync('function-keys.js','utf8');assert.equal(source,fs.readFileSync('backup-before-clean-shortcuts/function-keys.js','utf8'));
const a=source.indexOf('function normalizeRoom(raw){'),b=source.indexOf('function modal(prefill,normalize){'),c=source.indexOf('function install(win,'),end=source.indexOf('module.exports=');
assert(a>0&&b>a&&c>b&&end>c);
const normal=source.slice(a,b).replace('function normalizeRoom(raw)','function normalizeStarblastTarget(raw)');
const modal=source.slice(b,c);
let shortcuts=source.slice(c,end).replace('function install(win,','function registerCleanShortcuts(win,').replace(/normalizeRoom/g,'normalizeStarblastTarget').replace("case 'F5':wc.reload();break;","case 'F5':wc.reloadIgnoringCache();break;");
assert(shortcuts.includes('reloadIgnoringCache'));
const files={
 'src/room-target.js':"'use strict';\n"+normal+"module.exports={normalizeStarblastTarget};\n",
 'src/room-modal.js':"'use strict';\n"+modal+"module.exports={modal};\n",
 'src/shortcuts.js':"'use strict';\nconst {normalizeStarblastTarget}=require('./room-target');\nconst {modal}=require('./room-modal');\nconst KEYS=new Set(['F1','F2','F3','F4','F5','F11']);\n"+shortcuts+"module.exports={registerCleanShortcuts,normalizeStarblastTarget};\n",
 'function-keys.js':"'use strict';\n// Compatibility facade for existing window, menus, and tests.\nconst {registerCleanShortcuts,normalizeStarblastTarget}=require('./src/shortcuts');\nconst {modal}=require('./src/room-modal');\nmodule.exports={install:registerCleanShortcuts,normalizeRoom:normalizeStarblastTarget,modal,registerCleanShortcuts,normalizeStarblastTarget};\n"};
for(const [f,s] of Object.entries(files)){new vm.Script(s,{filename:f});if(f.startsWith('src/'))assert(!fs.existsSync(f),f+' exists')}
for(const [f,s] of Object.entries(files))fs.writeFileSync(f,s);
console.log('CLEAN_SHORTCUTS_INSTALLED');