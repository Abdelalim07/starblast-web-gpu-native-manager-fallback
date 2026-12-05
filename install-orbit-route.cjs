'use strict';
const fs=require('fs'),assert=require('assert'),path=require('path');
const p=path.join(__dirname,'userscript-core.js'),s=fs.readFileSync(p,'utf8');
const original='dns.lookup(u.hostname,{family:4,all:true},(err,addrs)=>{';
assert(s.includes(original),'DNS anchor missing');assert(!s.includes('function lookupUserscriptHost'));
const helper="function lookupUserscriptHost(hostname,options,callback){if(hostname.toLowerCase()==='orbit-sync.netlify.app'){const ip='75.2.60.5';if(!publicIP(ip)){callback(Error('Invalid Orbit route'));return}process.nextTick(()=>callback(null,[{address:ip,family:4}]));return}dns.lookup(hostname,options,callback)}\n";
const out=s.replace('function create(root){',helper+'function create(root){').replace(original,'lookupUserscriptHost(u.hostname,{family:4,all:true},(err,addrs)=>{');
assert(out.includes("servername:u.hostname,rejectUnauthorized:true"));
const backup=p+'.before-orbit-route-'+Date.now();fs.copyFileSync(p,backup);fs.writeFileSync(p,out,'utf8');console.log('ORBIT_ROUTE_INSTALLED; BACKUP='+path.basename(backup));