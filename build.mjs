import {cp,mkdir,readdir} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
for(const f of await readdir('public'))await cp('public/'+f,'dist/'+f,{recursive:true});
console.log('Static production assets staged in dist.');
