'use strict';
const os=require('os');
function applyHardwareAndRuntimeFlags(app,{native=true}={}){
 const flags=[['use-gl','angle'],['use-angle','d3d9'],['ignore-gpu-blocklist'],['enable-webgl']];
 if(native)flags.push(['host-resolver-rules','MAP orbit-sync.netlify.app 75.2.60.5'],['disable-background-networking'],['disable-component-update'],['disable-domain-reliability'],['disable-renderer-backgrounding'],['disable-background-timer-throttling'],['disable-backgrounding-occluded-windows'],['disable-spell-checking'],['disable-smooth-scrolling'],['js-flags','--max-old-space-size=1024']);
 for(const f of flags)app.commandLine.appendSwitch(...f);
}
function elevateMainProcessNetworkPriority(app){
 try{os.setPriority(process.pid,os.constants.priority.PRIORITY_ABOVE_NORMAL);
 for(const m of app.getAppMetrics()){if(m.pid===process.pid||!['GPU','Tab','Renderer'].includes(m.type))continue;try{if(os.getPriority(m.pid)<os.constants.priority.PRIORITY_NORMAL)os.setPriority(m.pid,os.constants.priority.PRIORITY_NORMAL)}catch(_){}}
 }catch(_){}
}
module.exports={applyHardwareAndRuntimeFlags,elevateMainProcessNetworkPriority};