'use strict';
const assert=require('assert'),fs=require('fs'),{install,popupOptions,authorization}=require('./discord-internal');
const oauth='https://discord.com/oauth2/authorize?client_id=123&redirect_uri='+encodeURIComponent('https://orbit-sync.netlify.app/callback')+'&state=fixture_secret_not_logged';
let handler,created,focus=0,show=0;const wc={setWindowOpenHandler(fn){handler=fn},on(n,fn){if(n==='did-create-window')created=fn},executeJavaScript(){return Promise.resolve(true)}};
const bridge=install({webContents:wc},{dialog:{showMessageBoxSync:()=>1},BrowserWindow:function(){}});
assert(authorization(oauth));assert(handler({url:oauth}).action==='allow');assert(handler({url:'https://evil.example/'}).action==='deny');assert(handler({url:'about:blank'}).action==='allow');
const events={};const child={isDestroyed:()=>false,isMinimized:()=>false,show(){show++},focus(){focus++},isVisible:()=>true,setMenu(){},webContents:{setWindowOpenHandler(){},on(n,fn){events[n]=fn},getURL(){return oauth}}};
created(child,{url:'about:blank'});assert(show===1&&focus===1);let blocked=false;events['will-navigate']({preventDefault(){blocked=true}},oauth);assert(!blocked);events['will-navigate']({preventDefault(){blocked=true}},'https://evil.example/');assert(blocked);assert(bridge.openFromGM(oauth));assert(!fs.readFileSync('Userscripts/error.log','utf8').includes('fixture_secret_not_logged'));assert(popupOptions().show);console.log('PASS: visible focused child, blank-to-OAuth flow, GM request routing, sensitive query values excluded');
