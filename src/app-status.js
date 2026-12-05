'use strict';
const fs=require('fs'),path=require('path');
function snapshot(app,root){
 const metrics=app.getAppMetrics();let privateKiB=0,cpu=0;const processes=metrics.map(m=>{const ram=Number(m.memory&&m.memory.privateBytes)||0,usage=Number(m.cpu&&m.cpu.percentCPUUsage)||0;privateKiB+=ram;cpu+=usage;return {type:m.type,privateMiB:Math.round(ram/1024),cpu:Math.round(usage*10)/10}});
 let renderer='Not yet measured',cooldown=0;try{const r=JSON.parse(fs.readFileSync(path.join(root,'startup-gpu-report.json'),'utf8'));renderer=String(r.webgl&&r.webgl.renderer||renderer).slice(0,220)}catch(_){}
 try{const r=JSON.parse(fs.readFileSync(path.join(root,'profile','genesis-rate-limit.json'),'utf8'));if(Number.isFinite(r.until))cooldown=Math.max(0,Math.ceil((r.until-Date.now())/1000))}catch(_){}
 return {processes,privateMiB:Math.round(privateKiB/1024),cpu:Math.round(cpu*10)/10,renderer,cooldown};
}
function show(app,root,dialog,win){const s=snapshot(app,root);return dialog.showMessageBox(win,{type:'info',title:'Application diagnostics',message:'Starblast Desktop — on-demand snapshot',detail:'Private memory: '+s.privateMiB+' MiB\nSampled process CPU total: '+s.cpu+'% (first sample may be zero)\nProcesses: '+s.processes.length+'\nGENESIS cooldown: '+s.cooldown+' s\nGPU startup renderer: '+s.renderer+'\n\nNo network requests or background sampling were started.',buttons:['Close']})}
module.exports={snapshot,show};