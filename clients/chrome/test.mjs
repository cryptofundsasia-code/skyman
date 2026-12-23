import {bridge,ask} from './server.mjs';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import vm from 'node:vm';
const result={answer:'Tổng cộng 20 bài',action:'highlight',id:1,value:''};
const fake=async(url,opts)=>{
 assert.equal(url,'https://api.openai.com/v1/responses');
 const body=JSON.parse(opts.body);assert.equal(body.store,false);assert(body.text.format.strict);
 return Response.json({output:[{content:[{type:'output_text',text:JSON.stringify(result)}]}]});
};
const server=bridge('test',d=>ask(d,fake));
await new Promise((ok,fail)=>server.on('error',fail).listen(18764,'127.0.0.1',ok));
try{
 const origin='chrome-extension://'+'a'.repeat(32);
 const req=(path,body={},o=origin,key='test')=>fetch('http://127.0.0.1:18764/'+path,{method:'POST',headers:{origin:o,authorization:'Bearer '+key},body:JSON.stringify(body)});
 assert.equal((await req('check')).status,200);
 assert.equal((await req('check',{},'https://example.org')).status,403);
 assert.equal((await req('check',{},origin,'invalid')).status,403);
 assert.equal((await req('ask')).status,400);
 assert.equal((await req('ask',{task:'X',readOnly:true,controls:[]}).then(r=>r.json())).action,'none');
 const html=read('extension/panel.html','utf8'),map={};
 for(const m of html.matchAll(/id="(\w+)"/g))map[m[1]]={value:'',focus(){},scrollIntoView(){}};
 const manifest=JSON.parse(read('extension/manifest.json'));
 for(const p of Object.values(manifest.icons))assert.equal(read('extension/'+p).readUInt32BE(16),Number(p.split('.')[0]));
 let marked=0;
 const el={isConnected:true,getClientRects:()=>[1],getAttribute:()=>null,innerText:'Tìm',closest:()=>null,matches:()=>false,scrollIntoView(){},animate(){marked++}};
 const env={document:{body:{innerText:'Địa lý có 8 bài'},getElementById:id=>map[id],querySelectorAll:()=>[el]},getSelection:()=>'',location:{href:'https://example.org'},getComputedStyle:()=>({visibility:'visible'}),URL,AbortController,fetch:(u,o)=>fetch(u,{...o,headers:{...o.headers,origin}}),chrome:{storage:{session:{get:async()=>({code:'test'})}},tabs:{query:async()=>[{id:1,url:'https://example.org'}],onActivated:{addListener(){}}},scripting:{executeScript:async o=>[{documentId:'doc',result:o.func(...o.args)}]}}};
 vm.runInNewContext(['page','panel'].map(p=>read('extension/'+p+'.js','utf8')).join('\n'),env);
 map.find.onclick();await map.read.onclick();assert(map.preview.textContent.includes('Địa lý'));
 await map.send.onclick();assert.equal(map.answer.textContent,result.answer);assert.equal(marked,0);
 await map.apply.onclick();assert.equal(marked,1);await map.apply.onclick();assert.equal(marked,1);
 await map.read.onclick();await map.send.onclick();el.innerText='Đã đổi';await map.apply.onclick();assert.equal(marked,1);
 console.log('PASS: pairing, origin, validation, read-only, icons, preview, simulated API, confirmation, stale target, replay');
}finally{server.close()}
