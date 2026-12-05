'use strict';
const path=require('path');
function preferences(){return {partition:'persist:starblast',nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,allowRunningInsecureContent:false,preload:undefined}}
async function configure(session,{native,root}){
 const ses=session.fromPartition('persist:starblast');
 ses.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/'+process.versions.chrome+' Safari/537.36');
 ses.setPermissionRequestHandler((w,p,cb)=>cb(false));
 if(native)require('./network-guard').attachCleanNetworkGuard(ses,require('electron').webContents);
 let extension=null;if(!native){try{extension=await ses.loadExtension(path.join(path.dirname(root),'extensions','tampermonkey'))}catch(_){}}
 return {session:ses,extension};
}
module.exports={preferences,configure};