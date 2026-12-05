'use strict';
const {spawnSync}=require('child_process'),path=require('path'),fs=require('fs');
const root=__dirname,tests=['test-desktop-enhancements.cjs','test-full-app-enhancement.cjs','test-network-recovery.cjs','test-keybindings.cjs'];
const files=['main.js','preload.js',...fs.readdirSync(path.join(root,'src')).filter(n=>n.endsWith('.js')).map(n=>'src/'+n)];
for(const file of files){const r=spawnSync(process.execPath,['--check',path.join(root,file)],{stdio:'inherit'});if(r.status!==0)process.exit(1)}
for(const file of tests){const r=spawnSync(process.execPath,[path.join(root,file)],{cwd:root,stdio:'inherit'});if(r.status!==0)process.exit(1)}
console.log('PASS: all automated regression suites. Runtime UI fixture is separate.');
