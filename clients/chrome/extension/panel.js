const $=id=>document.getElementById(id);
const base='http://127.0.0.1:18764/';
let snapshot,action,controller,version=0;
const message=s=>$('msg').textContent=s;
function reset(){
 version++;controller?.abort();snapshot=action=null;
 for(const id of ['preview','desc','answer','domain'])$(id).textContent='';
 for(const id of ['result','proposal','review','stop'])$(id).hidden=true;
 message('');
}
async function rpc(route,data,code,signal,endpoint=base){
 let r;
 try{r=await fetch(endpoint+route,{redirect:'error',method:'POST',headers:{Authorization:'Bearer '+code,'Content-Type':'application/json'},body:JSON.stringify(data),signal})}
 catch{throw Error('Không kết nối được. Kiểm tra Worker hoặc Start.cmd.')}
 const out=await r.json();
 if(!r.ok)throw Error(out.error||'Không thể kết nối.');
 return out;
}
$('generate').onclick=()=>{
 $('generated').textContent=Array.from(crypto.getRandomValues(new Uint8Array(20)),v=>v.toString(16).padStart(2,'0')).join('');
};
async function pair(code){
 const host=$('host').value.trim().replace(/\/$/,'');
 if(host&&!/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(host))
  return message('Cần địa chỉ https://ten.tai-khoan.workers.dev của bạn.');
 const endpoint=host?host+'/':base;
 if(!(host?/^[a-f0-9]{32,64}$/:/^[a-f0-9]{24}$/).test(code||''))return message('Cần mã Worker 32–64 ký tự hex hoặc mã 24 ký tự của Start.cmd.');
 try{
 const data=await rpc('check',{},code,undefined,endpoint);
 await chrome.storage.session.set({code,endpoint});
 $('generated').textContent='';$('code').value='';$('state').textContent='● '+new URL(endpoint).hostname+' · '+data.model;
 $('setup').hidden=true;message('');
 }catch(e){await chrome.storage.session.remove(['code','endpoint']);$('setup').hidden=false;$('state').textContent='Chưa kết nối';message(e.message)}
}
$('settings').onclick=()=>$('setup').hidden=!$('setup').hidden;
$('connect').onclick=()=>pair($('code').value.trim());
$('forget').onclick=async()=>{reset();await chrome.storage.session.remove(['code','endpoint']);$('state').textContent='Chưa kết nối';$('code').value=''};
$('demo').onclick=()=>chrome.tabs.create({url:base+'demo'});
$('clear').onclick=()=>{reset();$('task').value='';$('enable').checked=false};
$('stop').onclick=$('cancel').onclick=reset;
$('task').oninput=$('enable').onchange=reset;
for(const [id,prompt] of Object.entries({summary:'Tóm tắt nội dung thành 3 ý chính.',translate:'Dịch đoạn đã chọn sang tiếng Việt.',find:'Chỉ vị trí ô tìm kiếm trên trang.'})){
 $(id).onclick=()=>{reset();$('task').value=prompt;$('enable').checked=id==='find';$('task').focus()}
}
async function active(){return (await chrome.tabs.query({active:true,currentWindow:true}))[0]}
async function inject(target,command,data){
 const [r]=await chrome.scripting.executeScript({target,func:onPage,args:[command,data]});
 if(!r?.result)throw Error('blocked');
 return r;
}
$('read').onclick=async()=>{
 reset();const v=version,task=$('task').value.trim(),enable=$('enable').checked;
 if(!task)return message('Nhập yêu cầu hoặc chọn gợi ý.');
 try{
 const tab=await active();
 if(!/^https?:/.test(tab.url||''))throw Error();
 const {result,documentId}=await inject({tabId:tab.id},'read',enable);
 if(v!==version)return;
 const data={task,...result,readOnly:!enable||result.source==='Đoạn chọn'};
 snapshot={data,target:{tabId:tab.id,documentIds:[documentId]}};
 $('domain').textContent=new URL(tab.url).hostname+' · '+data.source;
 $('preview').textContent=data.text+'\n'+data.controls.map(c=>c.id+' · '+c.label).join('\n');
 $('review').hidden=false;$('review').scrollIntoView({block:'nearest'});
 }catch{message('Mở trang HTTP(S) thông thường, bấm biểu tượng tiện ích tại tab đó để cấp quyền rồi thử lại.')}
};
$('send').onclick=async()=>{
 const v=version,s=snapshot;if(!s)return;
 const {code,endpoint}=await chrome.storage.session.get(['code','endpoint']);
 if(v!==version)return;
 if(!code){$('setup').hidden=false;scrollTo(0,0);return message('Hãy ghép nối trước.')}
 $('review').hidden=true;$('stop').hidden=false;message('Đang phân tích…');controller=new AbortController();
 try{
 const a=await rpc('ask',s.data,code,controller.signal,endpoint);
 if(v!==version)return;
 message('');$('answer').textContent=a.answer;$('result').hidden=false;
 const labels={highlight:'Đánh dấu',click:'Nhấp',fill:'Điền ô tìm kiếm',up:'Cuộn lên',down:'Cuộn xuống'};
 const item=s.data.controls.find(c=>c.id===a.id);
 if(!s.data.readOnly&&Object.hasOwn(labels,a.action)&&(['up','down'].includes(a.action)||item)&&
 (a.action!=='fill'||item?.kind==='search'&&a.value&&s.data.task.includes(a.value))){
 action=a;$('desc').textContent=labels[a.action]+' · '+$('domain').textContent+(item?'\n'+item.label:'')+(a.action==='fill'?'\n“'+a.value+'”':'');
 $('proposal').hidden=false;
 }
 $('result').scrollIntoView({block:'nearest'});
 }catch(e){if(v===version){message(e.message);$('review').hidden=false}}
 finally{if(v===version)$('stop').hidden=true}
};
$('apply').onclick=async()=>{
 const s=snapshot,a=action;if(!s||!a)return;
 action=null;$('proposal').hidden=true;
 try{
 if((await active()).id!==s.target.tabId||s!==snapshot)throw Error();
 await inject(s.target,'act',a);message('Đã thực hiện một bước. Kiểm tra kết quả trên trang.');
 }catch{message('Đã chặn thao tác. Có thể trang đã đổi, ô đã có chữ hoặc nút nằm trong biểu mẫu.')}
};
chrome.tabs.onActivated.addListener(reset);
chrome.storage.session.get(['code','endpoint']).then(({code,endpoint})=>{
 if(code&&endpoint){$('host').value=endpoint===base?'':endpoint;pair(code)}
});
