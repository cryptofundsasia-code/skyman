// Only the local grammar can run without review. Recognition never submits AI requests.
const commands=new Map([
 ['cuộn lên','up'],['kéo lên','up'],['cuộn xuống','down'],['kéo xuống','down'],
 ['về đầu trang','home'],['lên đầu trang','home'],['xuống cuối trang','end'],['về cuối trang','end']
]);
function parseCommands(text){
 const parts=text.trim().replace(/[.!?]+$/,'').split(/,?\s+(?:rồi|sau đó)\s+/iu);
 if(parts.length>5)return null;
 const steps=parts.map((p,index)=>{
  const phrase=p.trim().replace(/^(hãy|giúp tôi)\s+/iu,'');
  if(index===0){
   const open=parseOpen(phrase);
   if(open)return open;
  }
  const type=commands.get(phrase.toLocaleLowerCase('vi'));
  if(type)return {type};
  const find=phrase.match(/^tìm (?:chữ|từ|cụm từ) (.{1,100})$/iu);
  if(find)return {type:'find',query:find[1]};
 });
 return steps.every(Boolean)?steps:null;
}
function localStep(step){
 if(document.visibilityState!=='visible')return false;
 if(step.type==='find')return window.find(step.query,false,false,true,false,false,false);
 if(step.type==='home'||step.type==='end')scrollTo({top:step.type==='home'?0:document.documentElement.scrollHeight,behavior:'instant'});
 else scrollBy({top:innerHeight*.8*(step.type==='up'?-1:1),behavior:'instant'});
 return true;
}
function parseTarget(text){
 const m=text.trim().replace(/[.!?]+$/,'').match(/^(nhấp|bấm|chỉ vị trí|điền vào ô tìm kiếm) (.{1,150})$/iu);
 if(!m)return null;
 const verb=m[1].toLocaleLowerCase('vi');
 const type=verb==='chỉ vị trí'?'highlight':verb.startsWith('điền')?'fill':'click';
 return {type,term:m[2]};
}
async function prepareTarget(command,ticket){
 const tab=await active();
 if(ticket!==version)return;
 if(!/^https?:/.test(tab.url||''))throw Error();
 const {result,documentId}=await inject({tabId:tab.id},'read',true);
 if(ticket!==version)return;
 const {type,term}=command;
 const matches=result.controls.filter(c=>type==='fill'?c.kind==='search':c.label.toLocaleLowerCase('vi')===term.toLocaleLowerCase('vi'));
 if(matches.length!==1)return message('Cần đúng một mục khớp. Bỏ chọn văn bản rồi thử lại với tên chính xác.');
 const item=matches[0];
 snapshot={target:{tabId:tab.id,documentIds:[documentId]}};
 action={action:type,id:item.id,value:type==='fill'?term:''};
 $('answer').textContent='Lệnh trực tiếp · '+new URL(tab.url).hostname;
 $('desc').textContent=({highlight:'Đánh dấu',click:'Nhấp',fill:'Điền'})[type]+' · '+item.label+(type==='fill'?' → '+term:'');
 $('result').hidden=$('proposal').hidden=false;
 $('result').scrollIntoView({block:'nearest'});
}
async function runDirect(){
 reset();
 const ticket=version,steps=parseCommands($('task').value);
 const command=parseTarget($('task').value);
 if(command){
  try{await prepareTarget(command,ticket)}catch{if(ticket===version)message('Hãy bấm biểu tượng SkyMan trên trang web rồi thử lại.')}
  return;
 }
 if(!steps)return message('Thử “mở VnExpress” hoặc “cuộn xuống”. Xem danh sách trang trong Quyền tự động hóa.');
 try{
  const tab=await active();
  if(ticket!==version)return;
  let tabId=tab.id;
  if(steps[0].type==='open'){
   tabId=await openSite(steps.shift(),ticket,tab.id,steps.length>0);
   if(tabId==null||ticket!==version)return;
  }else if(!/^https?:/.test(tab.url||''))throw Error();
  let target={tabId};
  for(const [index,step] of steps.entries()){
   if((await active()).id!==tabId||ticket!==version)return;
   const [status]=await chrome.scripting.executeScript({target,func:localStep,args:[step]});
   if(ticket!==version)return;
   if(!status?.result)return message('Dừng tại bước '+(index+1)+'. Kiểm tra trang hoặc cụm từ.');
   target={tabId,documentIds:[status.documentId]};
   message('Đã chạy '+(index+1)+'/'+steps.length+' bước.');
   if(index+1<steps.length)await new Promise(done=>setTimeout(done,600));
  }
 }catch{if(ticket===version)message('Bấm biểu tượng SkyMan trên tab web cần điều khiển rồi thử lại.')}
}
let listener,retryTimer,retries=0;
function scheduleRestart(rec){
 if(rec!==listener)return;
 if(!$('continuous').checked||retries>=3){
  stopVoice();return;
 }
 listener=null;
 $('mic').textContent='Đang nối lại…';
 retryTimer=setTimeout(()=>{
  retryTimer=null;
  if($('continuous').checked)startVoice();else stopVoice();
 },500*2**retries++);
}
function stopVoice(){
 clearTimeout(retryTimer);retryTimer=null;retries=0;
 const old=listener;listener=null;old?.abort();
 $('mic').textContent='● Bật mic';$('mic').setAttribute('aria-pressed','false');
 $('heard').textContent='Đã tắt micro.';
}
function halt(){stopVoice();reset();message('Đã dừng.')}
$('halt').onclick=halt;
$('permit').onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL('mic.html')});
$('run').onclick=runDirect;
$('mic').onclick=()=>listener||retryTimer?halt():startVoice();
function startVoice(){
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Speech)return message('Chrome này chưa hỗ trợ nhận dạng. Hãy nhập lệnh.');
 const rec=listener=new Speech();
 rec.lang='vi-VN';rec.continuous=true;rec.interimResults=true;
 rec.onresult=e=>{
  if(rec!==listener)return;
  let final='',pending='';
  for(let i=e.resultIndex;i<e.results.length;i++){
   const r=e.results[i];if(r.isFinal)final+=' '+r[0].transcript;else pending+=r[0].transcript;
  }
  $('heard').textContent=(final+' '+pending).trim();
  if(!final.trim())return;
  retries=0;
  if(/^(dừng|dừng lại|tắt mic|tắt micro)[.!?]?$/iu.test(final.trim()))return halt();
  reset();$('task').value=final.trim().slice(0,1800);
  if(parseTarget(final)||($('auto').checked&&parseCommands(final)))runDirect();
  else if($('auto').checked)message('Chưa tự chạy. Kiểm tra câu lệnh hoặc chọn Xem trước để hỏi AI.');
  else message('Đã nhận lệnh. Bấm Chạy lệnh trực tiếp để thực hiện.');
 };
 rec.onerror=e=>{if(rec===listener){
  if(e.error==='no-speech'&&$('continuous').checked)return scheduleRestart(rec);
  stopVoice();message(e.error==='not-allowed'?'Chọn Quyền mic để cấp quyền, sau đó thử lại.':'Không nhận được tiếng nói. Kiểm tra mạng và micro. '+e.error)}};
 rec.onend=()=>scheduleRestart(rec);
 try{
  rec.start();$('mic').textContent='● Đang nghe';$('mic').setAttribute('aria-pressed','true');
  $('heard').textContent='Nói tiếng Việt. Nói “dừng lại” để kết thúc.';
 }catch{stopVoice();message('Không mở được micro.')}
};
chrome.tabs.onActivated.addListener(({tabId})=>{
 const own=expectedTab===tabId;
 expectedTab=null;
 if(!own){reset();stopVoice()}
});
window.addEventListener('pagehide',halt);
window.addEventListener('keydown',e=>{if(e.key==='Escape')halt()});
$('clear').addEventListener('click',stopVoice);
