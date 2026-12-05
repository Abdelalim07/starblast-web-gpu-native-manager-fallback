'use strict';
const assert=require('assert'),{entry,authorization,navigationAllowed,install}=require('./discord-internal');
const relay='https://relay.latruffhivernale.com/fixture?code=fixture_not_real';
const oauth='https://discord.com/oauth2/authorize?client_id=123&redirect_uri='+encodeURIComponent('https://relay.latruffhivernale.com/callback')+'&response_type=code';
assert(entry(relay).relayEntry);assert(!entry('https://relay.latruffhivernale.com/fixture?access_token=fixture'));assert(!entry('https://relay.latruffhivernale.com.evil.example/fixture?code=fixture'));
assert(!navigationAllowed('https://evil.example/',entry(relay)));assert(navigationAllowed(oauth,entry(relay)));
let handler,created,events={},approved=0;const wc={setWindowOpenHandler(f){handler=f},on(n,f){if(n==='did-create-window')created=f}};
install({webContents:wc},{dialog:{showMessageBoxSync(){approved++;return 1}},BrowserWindow:function(){}});
assert(handler({url:relay}).action==='allow');created({isDestroyed:()=>false,isMinimized:()=>false,show(){},focus(){},isVisible:()=>true,setMenu(){},webContents:{setWindowOpenHandler(){},on(n,f){events[n]=f}}},{url:relay});let denied=false;events['will-redirect']({preventDefault(){denied=true}},oauth,false,true);assert(!denied);assert(approved===2);events['will-redirect']({preventDefault(){denied=true}},'https://evil.example/',false,true);assert(denied);console.log('PASS: approved relay entry -> approved Discord OAuth -> restricted callback; fake code only.');
