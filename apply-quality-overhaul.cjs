'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
const backup='backup-before-complete-quality-overhaul/',manifest=JSON.parse(fs.readFileSync(backup+'manifest.json','utf8').replace(/^\uFEFF/,''));
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
for(const r of manifest){assert.equal(hash(backup+r.file),r.sha256.toLowerCase());assert.equal(hash(r.file),r.sha256.toLowerCase(),r.file)}
const f='src/sk-theme-parity.js';let s=fs.readFileSync(f,'utf8');
s=s.replace('clanOwned=new WeakMap(),memo=new Map()','clanOwned=new WeakMap(),memo=new Map(),clanCache=new Map()');
const start=s.indexOf(' function applyClan('),end=s.indexOf(' function observeTheme()',start);assert(start>0&&end>start);
s=s.slice(0,start)+fs.readFileSync('quality-clan-rules.txt','utf8')+s.slice(end);
s=s.replace("theme=[root.dataset.theme,read('--surface'),read('--accent')].join('|');","dark=root.dataset.theme==='dark';surface=read('--surface');clanCache.clear();rulesDirty=true;theme=[root.dataset.theme,surface,read('--accent')].join('|');");
s=s.replace('for(const e of batch)applyClan(e)}','for(const e of batch)applyClan(e);updateRules()}');
s=s.replace('if(r.target.matches(selector))pending.add(r.target);','if(r.target.matches(selector)){const {c,literal}=declarationFor(r.target);if(!literal||!rules.has(literal)||!/^#[0-9a-f]{3,8}$/i.test(c))pending.add(r.target)}');
s=s.replace('if(n.nodeType!==1)continue;','if(n.nodeType!==1||n===sheet||sheet.contains(n))continue;');
let css=fs.readFileSync('src/sk-legacy.css','utf8');
css+="\n/* Chromium 100 lacks dynamic viewport units; preserve drawer geometry. */\n@supports not (height: 100dvh) {\n .players-sidebar {height:100vh;max-height:100vh}\n .players-sidebar-clans {max-height:min(160px,22vh)}\n}\n";
new vm.Script(s);assert(s.includes('updateRules()'));fs.writeFileSync(f,s);fs.writeFileSync('src/sk-legacy.css',css);console.log('QUALITY_PATCH_INSTALLED');