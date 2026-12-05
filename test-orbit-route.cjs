'use strict';
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto');
const root=__dirname;const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sk-orbit-route-'));
const fixture=path.join(dir,'fixture.user.js');
const report={runtime:process.versions.electron?'Electron '+process.versions.electron:'Node '+process.version,fixtureOnly:true};
async function run(){
 const core=require(path.join(root,'userscript-core.js')),store=core.create(dir);
 fs.writeFileSync(fixture,['// ==UserScript==','// @name Network fixture','// @match https://starblast.io/*','// @grant GM_xmlhttpRequest','// @connect orbit-sync.netlify.app','// @connect relay.latruffhivernale.com','// ==/UserScript==','// No executable content.'].join('\n'));
 const row=store.importFile(fixture)[0];store.toggle(row.id,true);
 function probe(host){return new Promise(resolve=>{const start=Date.now();try{store.request(row.id,{url:'https://'+host+'/',method:'GET',timeout:12000},(type,r)=>resolve({host,type,status:r.status||null,error:r.error||null,ms:Date.now()-start}))}catch(e){resolve({host,error:e.message})}})}
 report.responses=await Promise.all([probe('orbit-sync.netlify.app'),probe('relay.latruffhivernale.com'),probe('example.com')]);
 report.passed=report.responses[0].type==='load'&&report.responses[0].status===200&&report.responses[1].type==='load'&&report.responses[1].status===200&&!!report.responses[2].error;
}
function finish(){fs.writeFileSync(path.join(root,'orbit-manager-'+(process.versions.electron?'electron':'node')+'-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));try{fs.rmSync(dir,{recursive:true,force:true})}catch(e){}if(process.versions.electron)require('electron').app.quit();else process.exitCode=report.passed?0:1}
if(process.versions.electron){const {app}=require('electron');app.setPath('userData',path.join(dir,'profile'));app.whenReady().then(run).catch(e=>report.error=e.message).finally(finish)}else run().catch(e=>report.error=e.message).finally(finish);