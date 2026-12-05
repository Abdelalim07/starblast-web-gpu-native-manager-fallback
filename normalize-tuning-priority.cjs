'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert'),file='main.js';let s=fs.readFileSync(file,'utf8');
const a="if(useNativeShim){try{const os=require('os');os.setPriority(process.pid,os.constants.priority.PRIORITY_ABOVE_NORMAL)}catch(e){}";
assert(s.includes(a));assert(!s.includes('normalizeChildPriorities'));
const functionCode="function normalizeChildPriorities(){if(!useNativeShim)return;try{const os=require('os');for(const m of app.getAppMetrics()){if(m.pid!==process.pid&&['GPU','Tab','Renderer'].includes(m.type)){try{if(os.getPriority(m.pid)<os.constants.priority.PRIORITY_NORMAL)os.setPriority(m.pid,os.constants.priority.PRIORITY_NORMAL)}catch(e){}}}}catch(e){}}\n";
const anchor="async function game(){";assert(s.includes(anchor));s=s.replace(anchor,functionCode+anchor);
const live="await win.loadURL('https://starblast.io/');\n";assert(s.includes(live));s=s.replace(live,live+"normalizeChildPriorities();\n");
new vm.Script(s);fs.writeFileSync(file,s,'utf8');console.log('CHILD_PRIORITY_GUARD_INSTALLED');