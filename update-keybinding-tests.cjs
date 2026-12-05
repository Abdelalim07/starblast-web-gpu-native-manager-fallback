'use strict';
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const backup='backup-before-keybindings-20261127-004712/';
const names=['test-full-app-enhancement.cjs','test-desktop-enhancements.cjs','run-regression.cjs'];
for(const f of names){assert(!fs.existsSync(backup+f));fs.copyFileSync(f,backup+f)}
const edits=[
 [names[0],s=>s.replace("'src/shortcuts.js',","")],
 [names[1],s=>s.replace("['src/window.js','src/menu.js']","['src/window.js','src/menu.js','src/shortcuts.js']")],
 [names[2],s=>s.replace("'test-network-recovery.cjs'];","'test-network-recovery.cjs','test-keybindings.cjs'];")]
];
for(const [f,fn] of edits){const old=fs.readFileSync(f,'utf8'),s=fn(old);assert.notEqual(s,old,f);new vm.Script(s,{filename:f});fs.writeFileSync(f,s)}
console.log('REGRESSION_EXPECTATIONS_UPDATED');
