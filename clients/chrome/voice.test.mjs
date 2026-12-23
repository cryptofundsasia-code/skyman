import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import worker from './gateway.mjs';
const nodes={},$=id=>nodes[id]??={add(){},addEventListener(){},setAttribute(){},scrollIntoView(){},value:''};
let activated,rec,steps=[],clicks=0;
const env={clearTimeout,Option:class{},window:{addEventListener(){},SpeechRecognition:class{start(){rec=this}abort(){}}},$,setTimeout,
 version:0,reset(){env.version++},message(){},active:async()=>({id:3,url:'https://example.org'}),URL,
 chrome:{tabs:{onActivated:{addListener(fn){activated=fn}}},scripting:{executeScript:async o=>{
 steps.push(o.args[0].type);return [{result:true,documentId:'abc'}]
 }}},snapshot:null,action:null,inject:async(t,cmd)=>{if(cmd==='act')clicks++;
 return {result:{controls:[{kind:'button',label:'Liên hệ',id:1}]},documentId:'doc'}}};
vm.runInNewContext(readFileSync('extension/runtime.js','utf8')+'\n'+readFileSync('extension/voice.js','utf8'),env);
assert.equal(env.parseCommands('cuộn xuống rồi gửi tiền'),null);
assert.equal(env.parseCommands('cuộn lên rồi '.repeat(5)+'cuộn lên'),null);
assert.equal(env.parseCommands('Cuộn xuống, rồi tìm chữ Bản đồ.')[1].query,'Bản đồ');
$('auto').checked=true;$('mic').onclick();assert.equal(rec.lang,'vi-VN');
const speak=(transcript,isFinal=true)=>rec.onresult({resultIndex:0,results:[{isFinal,0:{transcript}}]});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
speak('Cuộn xuống',false);await wait(10);assert.equal(steps.length,0);
speak('Cuộn xuống rồi cuộn lên');await wait(20);speak('Dừng lại');await wait(650);
assert.deepEqual(steps,['down']);
$('mic').onclick();speak('Nhấp Liên hệ');await wait(10);assert.equal(env.action.id,1);assert.equal(clicks,0);
const origin='chrome-extension://'+'a'.repeat(32);
const config={PAIR_CODE:'f'.repeat(40),OPENAI_API_KEY:'fake'};
const req=(method,code)=>worker.fetch(new Request('https://test.invalid/check',{method,headers:{Origin:origin,Authorization:'Bearer '+code}}),config);
assert.equal((await req('OPTIONS')).headers.get('access-control-allow-origin'),origin);
assert.equal((await req('POST','wrong')).status,403);
assert.equal((await req('POST',config.PAIR_CODE)).status,200);
console.log('PASS: vi-VN, interim, chain, stop, click review, Worker CORS and pairing');

assert.equal(env.parseCommands('Mở trình duyệt VnExpress')[0].url,'https://vnexpress.net/');
assert.equal(env.parseCommands('Mở báo VN Express.')[0].url,'https://vnexpress.net/');
assert.equal(env.parseCommands('Mở trình duyệt VnExpress.net rồi cuộn xuống')[1].type,'down');
for(const phrase of ['mở javascript:alert(1)','mở vnexpress.net.evil.test','mở VnExpress rồi mở Google','mở https://wrong.invalid']){
 assert.equal(env.parseCommands(phrase),null);
}
const manifest=JSON.parse(readFileSync('extension/manifest.json'));
assert.deepEqual([...vm.runInContext('sites.map(s=>"https://"+s[1]+"/*")',env)],manifest.optional_host_permissions);
let tab={id:1,url:'chrome-extension://abc/mic.html'},allowed=false,created=[];
env.active=async()=>tab;
env.chrome.permissions={contains:async()=>allowed};
env.chrome.tabs.create=async opts=>{created.push(opts);return {id:created.length+1}};
env.chrome.tabs.update=async id=>{
 tab={id,url:created.at(-1).url,status:'complete'};
 activated?.({tabId:id});
};
$('auto').checked=false;
speak('Mở trình duyệt VnExpress');await wait(20);assert.equal(created.length,0);
$('auto').checked=true;
speak('Mở trình duyệt VnExpress');await wait(20);
assert.equal(created.length,1);assert.equal(tab.url,'https://vnexpress.net/');
steps=[];
speak('Mở VnExpress rồi cuộn xuống');await wait(20);assert.equal(steps.length,0);
allowed=true;
speak('Mở VnExpress rồi cuộn xuống');await wait(20);assert.deepEqual(steps,['down']);
$('continuous').checked=true;
const old=rec;rec.onend();await wait(600);assert.notEqual(rec,old);
const latest=rec;rec.onend();$('halt').onclick();await wait(1100);assert.equal(latest,rec);
$('mic').onclick();activated({tabId:999});speak('Mở Google');await wait(20);assert.equal(created.length,3);
console.log('PASS: mic tab, VnExpress, manual mode, optional permission, load chain, speech restart, stop, tab change');
