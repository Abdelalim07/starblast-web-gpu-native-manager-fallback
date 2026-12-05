const assert=require('assert'),{normalizeRoom}=require('./function-keys');
const full='https://starblast.io/#2692@51.255.91.80:3017';
for(const s of [full,'http://starblast.io/#2692@51.255.91.80:3017','https://www.starblast.io/#2692@51.255.91.80:3017','http://www.starblast.io/#2692@51.255.91.80:3017','#2692@51.255.91.80:3017','2692@51.255.91.80:3017',' '+full+' '])assert.equal(normalizeRoom(s),full);
for(const s of ['2692','#2692','https://starblast.io/#2692','http://www.starblast.io/#2692'])assert.equal(normalizeRoom(s),'https://starblast.io/#2692');
for(const s of ['Alpha9','#Alpha9','https://starblast.io/#Alpha9','Alpha_9-abc'])assert.equal(normalizeRoom(s),'https://starblast.io/#'+s.split('#').pop());
assert.equal(normalizeRoom('#custom@server.example.com:3017'),'https://starblast.io/#custom@server.example.com:3017');
for(const s of ['https://evil.example/#2692','https://starblast.io@evil.example/#2692','javascript:alert(1)','https://starblast.io/path#2692','https://starblast.io/?q=x#2692','2692@51.255.91.999:3017','2692@51.255.91.80:65536','2692@51.255.91.80:0','2692@51.255.91.80','2692@bad host:3017','2692@@host:3017','https://starblast.io/#2692%40host:3017'])assert.equal(normalizeRoom(s),null,s);
console.log('PASS: 28 normalization cases; direct host and port preserved, invalid links rejected');