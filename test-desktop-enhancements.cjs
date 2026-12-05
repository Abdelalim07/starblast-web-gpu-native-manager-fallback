'use strict';
const assert=require('assert'),fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{EventEmitter}=require('events');
const s=require('./src/desktop-settings'),shot=require('./src/game-screenshot'),rec=require('./src/desktop-recovery');
let n=0;function check(a,b){assert.deepStrictEqual(a,b);n++}
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sk-desktop-unit-'));try{
 const p=s.create(dir);check(p.get().startup,'play');check(p.update({startup:'radar',profile:'gaming',notifications:true,themeParity:false,evil:'x'}).startup,'radar');check(s.create(dir).get().themeParity,false);check(s.validate({startup:'__proto__',profile:'bad',notifications:'yes'}),s.defaults);
 for(const url of ['https://starblast.io/#2692','https://sk-serverlist.pages.dev/api/auth/discord/callback?code=private','https://discord.com/','https://starblast.io.evil.test/'])check(s.safePage(url),null);
 p.begin();p.record('https://sk-serverlist.pages.dev/fleet/');p.record('https://starblast.io/#2692');check(s.create(dir).previous(),'fleet');p.end();check(s.create(dir).previous(),null);
 const wc=new EventEmitter();let url='https://starblast.io/#2692@51.255.91.80:3017',captures=0,writes=0,nav=[];wc.getURL=()=>url;const image={isEmpty:()=>false,getSize:()=>({width:1280,height:1024})};wc.capturePage=async()=>{captures++;return image};const win={webContents:wc,isDestroyed:()=>false};const capture=shot.create(win,{writeImage:i=>{check(i,image);writes++}});
 check((await capture()).ok,true);check(captures,1);check(writes,1);url='https://sk-serverlist.pages.dev/';check((await capture()).ok,false);check(writes,1);check(shot.isRoom('https://starblast.io/#x@51.255.91.80:65536'),false);
 let notices=0;class Notification{static isSupported(){return true}show(){notices++}}
 url='https://starblast.io/#2692';const r=rec.install({Notification},win,p,{navigate:u=>nav.push(u)});wc.emit('did-fail-load',{},-105,'secret','https://evil.test/?token=secret',true);check(notices,0);check(r.snapshot().events[0].code,'-105');check(JSON.stringify(r.snapshot()).includes('secret'),false);
 url='https://sk-serverlist.pages.dev/';p.update({profile:'balanced'});wc.emit('render-process-gone',{}, {reason:'crashed'});check(notices,1);check(r.snapshot().crashed,true);await r.retry();check(nav[0],'https://sk-serverlist.pages.dev/');for(let i=0;i<40;i++)r.record('test','safe');check(r.snapshot().events.length,32);check(notices,1);
 const manifest=JSON.parse(fs.readFileSync('backup-before-approved-enhancements/manifest.json','utf8').replace(/^\uFEFF/,''));const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');for(const x of manifest){check(hash('backup-before-approved-enhancements/'+x.file),x.sha256.toLowerCase());if(!['src/window.js','src/menu.js','src/shortcuts.js'].includes(x.file.replace(/\\/g,'/')))check(hash(x.file),x.sha256.toLowerCase())}
 console.log('PASS '+n+' assertions: preferences, recovery, notifications, screenshot, origin guards, backup and unchanged legacy files');
 }finally{fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e.stack);process.exitCode=1});
