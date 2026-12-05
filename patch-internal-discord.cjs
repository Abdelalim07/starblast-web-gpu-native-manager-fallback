const fs=require('fs'),assert=require('assert'),p='main.js';let s=fs.readFileSync(p,'utf8');
const old="const discord=require('./discord-links').install(win,{dialog,shell});";
assert(s.includes(old),'Game handler missing');
assert(s.includes("const ses=session.fromPartition('persist:starblast');ses.setPermissionRequestHandler"),'Session anchor missing');
fs.copyFileSync(p,'main.before-internal-discord-'+Date.now()+'.js');fs.copyFileSync('discord-links.js','discord-links.before-internal-'+Date.now()+'.js');
s=s.replace(old,"const discord=require('./discord-internal').install(win,{dialog,BrowserWindow});");
s=s.replace('Open Discord in Brave','Open Discord window');
s=s.replace("const ses=session.fromPartition('persist:starblast');ses.setPermissionRequestHandler","const ses=session.fromPartition('persist:starblast');ses.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/'+process.versions.chrome+' Safari/537.36');ses.setPermissionRequestHandler");
fs.writeFileSync(p,s,'utf8');console.log('INTERNAL_DISCORD_PATCH_OK');