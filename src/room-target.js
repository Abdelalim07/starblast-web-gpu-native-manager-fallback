'use strict';
function normalizeStarblastTarget(raw){
 if(typeof raw!=='string'||raw.length>512)return null;
 let fragment=raw.trim();if(!fragment||/[\s\x00-\x1f\x7f]/.test(fragment))return null;
 if(/^https?:\/\//i.test(fragment)){try{const u=new URL(fragment);if(!['http:','https:'].includes(u.protocol)||!['starblast.io','www.starblast.io'].includes(u.hostname)||u.username||u.password||u.port||u.pathname!=='/'||u.search||!u.hash)return null;fragment=u.hash.slice(1)}catch(e){return null}}
 else fragment=fragment.replace(/^#/,'');
 const m=/^([A-Za-z0-9_-]{1,128})(?:@([A-Za-z0-9.-]{1,253}):([0-9]{1,5}))?$/.exec(fragment);
 if(!m)return null;
 if(m[2]){const host=m[2],port=Number(m[3]);if(port<1||port>65535)return null;
 if(/^[0-9.]+$/.test(host)){const parts=host.split('.');if(parts.length!==4||parts.some(x=>!/^(0|[1-9][0-9]{0,2})$/.test(x)||Number(x)>255))return null}
 else if(!host.split('.').every(x=>/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(x)))return null}
 return 'https://starblast.io/#'+fragment;
}
module.exports={normalizeStarblastTarget};
