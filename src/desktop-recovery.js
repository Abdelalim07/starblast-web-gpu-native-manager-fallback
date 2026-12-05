'use strict';
const {safePage,routes}=require('./desktop-settings');
function install(electron,win,store,navigation){
 const {Notification}=electron,wc=win.webContents,events=[];let lastNotice=0,crashed=false;
 function page(){try{return safePage(wc.getURL())||store.last()}catch(_){return store.last()}}
 function record(kind,code){const item={kind,code:String(code).slice(0,60),page:page(),at:new Date().toISOString()};events.push(item);if(events.length>32)events.shift();
  const prefs=store.get();if(!prefs.notifications||prefs.profile==='eco'||(prefs.profile==='gaming'&&require('./game-screenshot').isRoom(wc.getURL()))||Date.now()-lastNotice<30000||!Notification.isSupported())return;
  try{const n=new Notification({title:'Starblast Desktop',body:kind==='renderer-crash'?'A page renderer stopped. Open Recovery in the control center.':'Page load failed. Open Recovery for details.'});n.show();lastNotice=Date.now()}catch(_){}
 }
 wc.on('did-fail-load',(_e,code,_desc,_url,main)=>{if(main&&code!==-3)record('load-failed',code)});
 wc.on('render-process-gone',(_e,details)=>{crashed=true;record('renderer-crash',details.reason)});
 wc.on('did-finish-load',()=>{try{store.record(wc.getURL());crashed=false}catch(_){record('settings-write-failed','storage')}});
 function retry(){return navigation.navigate(routes[page()]||routes.play)}
 function restore(){return navigation.navigate(routes[store.previous()||store.last()]||routes.play)}
 return {restore,snapshot:()=>({events:events.slice(),previous:store.previous(),last:store.last(),crashed}),retry,record};
}
module.exports={install};