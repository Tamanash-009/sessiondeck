export const TYPES=['Activity','Talk','Demo','Break','Discussion'];
export const MAX=60;
export const blank=()=>({version:1,title:'Untitled workshop',blocks:[],timer:{activeId:null,elapsed:0,startedAt:null}});
export function block(x){
 if(!x||typeof x!=='object'||typeof x.id!=='string'||!/^[-\w]{1,80}$/.test(x.id))throw Error('Invalid block ID.');
 const title=String(x.title??'').trim(),notes=String(x.notes??'').trim();if(!title||title.length>100||notes.length>500)throw Error('Use 1–100 title characters and up to 500 note characters.');
 if(!Number.isInteger(x.minutes)||x.minutes<1||x.minutes>180)throw Error('Choose a duration from 1–180 minutes.');
 if(!TYPES.includes(x.type))throw Error('Choose a valid activity type.');
 return {id:x.id,title,minutes:x.minutes,type:x.type,notes};
}
export function state(x){
 if(!x||x.version!==1||!Array.isArray(x.blocks)||x.blocks.length>MAX)throw Error('Invalid workshop backup.');
 const title=String(x.title??'').trim();if(!title||title.length>100)throw Error('Workshop title must contain 1–100 characters.');
 const ids=new Set(),blocks=x.blocks.map(v=>{const b=block(v);if(ids.has(b.id))throw Error('Duplicate block ID.');ids.add(b.id);return b});
 const t=x.timer;if(!t||!(t.activeId===null||ids.has(t.activeId))||!Number.isFinite(t.elapsed)||t.elapsed<0||t.elapsed>1e12||!(t.startedAt===null||(Number.isFinite(t.startedAt)&&t.startedAt>=0&&t.startedAt<=8.64e15)))throw Error('Invalid timer data.');
 if(t.activeId===null&&(t.elapsed!==0||t.startedAt!==null))throw Error('Timer requires an active block.');
 return {version:1,title,blocks,timer:{activeId:t.activeId,elapsed:t.elapsed,startedAt:t.startedAt}};
}
export function elapsed(t,now=Date.now()){return t.elapsed+(t.startedAt===null?0:Math.max(0,now-t.startedAt))}
export function start(t,now=Date.now()){if(!t.activeId)throw Error('Select an agenda block.');if(t.startedAt!==null)return t;return {...t,startedAt:now}}
export function pause(t,now=Date.now()){return {...t,elapsed:elapsed(t,now),startedAt:null}}
export function reset(t){return {...t,elapsed:0,startedAt:null}}
export function choose(t,id){return id===t.activeId?t:{activeId:id,elapsed:0,startedAt:null}}
export function remaining(t,minutes,now=Date.now()){const delta=minutes*60000-elapsed(t,now);return delta>=0?Math.ceil(delta/1000):-Math.floor(-delta/1000)}
export function clock(seconds){const n=Math.max(0,Math.floor(Math.abs(seconds)));const h=Math.floor(n/3600),m=Math.floor(n/60)%60,s=n%60;return (h?String(h).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
export const length=blocks=>blocks.reduce((n,b)=>n+b.minutes,0);
export const position=(blocks,id)=>blocks.findIndex(b=>b.id===id);
export function reorder(blocks,id,delta){const i=position(blocks,id),j=i+delta;if(i<0||j<0||j>=blocks.length)return [...blocks];const result=[...blocks];[result[i],result[j]]=[result[j],result[i]];return result}
const escape=s=>String(s).replace(/\r\n|\r|\n/g,' ').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/([\\`*_{}\[\]()#+!|~])/g,'\\$1');
export function markdown(x){
 const s=state(x);let total=0,lines=['# '+escape(s.title),'','Planned duration: '+length(s.blocks)+' min',''];
 for(const b of s.blocks){const end=total+b.minutes;lines.push('## '+'minute '+total+'–'+end+' · '+escape(b.title),'','- Type: '+escape(b.type),'- Duration: '+b.minutes+' min');if(b.notes)lines.push('- Notes: '+escape(b.notes));lines.push('');total=end;}
 return lines.join('\n')+'\n';
}
export function sample(){return {version:1,title:'Build your first cloud app',blocks:[
 {id:'demo-1',title:'Welcome & map the session',minutes:5,type:'Talk',notes:'Explain the outcome and agenda.'},
 {id:'demo-2',title:'Architecture walkthrough',minutes:15,type:'Demo',notes:'Sketch browser, API and cloud storage.'},
 {id:'demo-3',title:'Hands-on build',minutes:25,type:'Activity',notes:'Create and run a small example with fictional data.'},
 {id:'demo-4',title:'Coffee break',minutes:5,type:'Break',notes:'Let participants stretch.'},
 {id:'demo-5',title:'Reflect & next steps',minutes:10,type:'Discussion',notes:'Ask participants what they would improve.'}
 ],timer:{activeId:'demo-1',elapsed:0,startedAt:null}}}
