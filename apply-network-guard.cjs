'use strict';const fs=require('fs'),assert=require('assert'),vm=require('vm');
const f='src/session.js';let s=fs.readFileSync(f,'utf8');assert.equal(s,fs.readFileSync('backup-before-network-guard/src/session.js','utf8'));
const a="ses.setPermissionRequestHandler((w,p,cb)=>cb(false));";assert(s.includes(a));s=s.replace(a,a+"\n if(native)require('./network-guard').attachCleanNetworkGuard(ses,require('electron').webContents);");new vm.Script(s);fs.writeFileSync(f,s);console.log('NETWORK_GUARD_INSTALLED');
