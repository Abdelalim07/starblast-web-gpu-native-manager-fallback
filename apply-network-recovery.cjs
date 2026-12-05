'use strict';
const fs=require('fs'),assert=require('assert'),vm=require('vm'),crypto=require('crypto');
const backup='backup-before-network-recovery',manifest=JSON.parse(fs.readFileSync(backup+'/manifest.json','utf8').replace(/^\uFEFF/,''));
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
for(const x of manifest){assert.equal(hash(backup+'/'+x.file),x.sha256.toLowerCase());assert.equal(hash(x.file),x.sha256.toLowerCase(),x.file)}
let build=fs.readFileSync('src/build-preload.cjs','utf8');assert(build.includes("['userscript-bridge.js','quit-controller.js']"));build=build.replace("['userscript-bridge.js','quit-controller.js']","['sk-radar-compat.js','userscript-bridge.js','quit-controller.js']");
let core=fs.readFileSync('userscript-core.js','utf8');const a="function create(root){const folder=";assert(core.includes(a));core=core.replace(a,"function create(root){const cooldown=require('./src/genesis-cooldown').create(root);const folder=");
const b="const timeout=Math.min(30000,Math.max(1000,Number(d.timeout)||15000));";assert(core.includes(b));core=core.replace(b,"const paused=cooldown.check(d.url);if(paused){let canceled=false;process.nextTick(()=>{if(!canceled)callback('error',paused)});return ()=>{canceled=true}}"+b);
const c="res.on('end',()=>{if(res.statusCode>=300";assert(core.includes(c));core=core.replace(c,"res.on('end',()=>{if(done)return;cooldown.observe(d.url,res.statusCode,res.headers['retry-after'],method);if(res.statusCode>=300");
const e="return {folder,list,importFile,updateFile,recompile,toggle,remove,active,write,request,find}";assert(core.includes(e));core=core.replace(e,"return {folder,list,importFile,updateFile,recompile,toggle,remove,active,write,request,find,networkDiagnostics:()=>({events:cooldown.snapshot(),remainingSeconds:cooldown.remaining()})}");
const files={'src/build-preload.cjs':build,'userscript-core.js':core};
for(const [f,s] of Object.entries(files))new vm.Script(s,{filename:f});
for(const [f,s] of Object.entries(files))fs.writeFileSync(f,s);console.log('PATCH_OK');