// Navigation is restricted to exact aliases. Never turn a transcript into an arbitrary URL.
const sites=[
 ['VnExpress','vnexpress.net','vn express','v n express','vi en express','vietnam express'],
 ['YouTube','www.youtube.com','you tube'],
 ['Google','www.google.com'],
 ['GitHub','github.com','git hub'],
 ['Wikipedia','vi.wikipedia.org','wiki'],
 ['Tuổi Trẻ','tuoitre.vn','tuổi trẻ online'],
 ['Dân trí','dantri.com.vn'],
 ['Thanh Niên','thanhnien.vn']
];
function normalizeSpeech(s){
 return s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/đ/g,'d').replace(/\s+/g,' ').trim();
}
function parseOpen(phrase){
 const m=normalizeSpeech(phrase).match(/^(?:mo|vao|truy cap|di den)(?: trinh duyet)?(?: trang web| trang| bao| website| web)? (.+)$/);
 if(!m)return;
 const key=m[1].replace(/ /g,'');
 const site=sites.find(row=>row.some(name=>normalizeSpeech(name).replace(/ /g,'')===key));
 if(site)return {type:'open',name:site[0],url:'https://'+site[1]+'/'};
}
let expectedTab=null;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function openSite(step,ticket,sourceId,follow){
 const origin=step.url+'*';
 const granted=await chrome.permissions.contains({origins:[origin]});
 if(ticket!==version||(await active()).id!==sourceId||ticket!==version)return;
 const tab=await chrome.tabs.create({url:step.url,active:false});
 if(ticket!==version||(await active()).id!==sourceId||ticket!==version)return;
 expectedTab=tab.id;
 try{
  await chrome.tabs.update(tab.id,{active:true});
 }catch(e){expectedTab=null;throw e}
 if(ticket!==version)return;
 $('site').value=origin;
 message('Đã mở '+step.name+'.'+(granted?'':' Muốn cuộn hoặc tìm tự động, chọn Cấp quyền trang.'));
 if(!follow||!granted)return;
 message('Đang chờ '+step.name+' tải…');
 const end=Date.now()+15000;
 while(ticket===version&&Date.now()<end){
  const current=await active();
  if(ticket!==version||current.id!==tab.id)return;
  if(current.status==='complete'&&current.url?.startsWith(step.url))return tab.id;
  await delay(250);
 }
 if(ticket===version)message('Trang chưa sẵn sàng hoặc đã chuyển tên miền. Đã dừng chuỗi.');
}
for(const [name,host] of sites)$('site').add(new Option(name,'https://'+host+'/*'));
$('grant').onclick=async()=>{
 const origins=[$('site').value];
 try{
  const ok=await chrome.permissions.request({origins});
  message(ok?'Đã cấp quyền cho '+new URL(origins[0]).hostname+'. Hãy chạy lệnh tiếp theo.':'Chưa cấp quyền. Bạn vẫn có thể mở trang.');
 }catch{message('Không cấp được quyền. Hãy bấm biểu tượng SkyMan trên trang đích.')}
};
$('revoke').onclick=async()=>{
 halt();
 const removed=await chrome.permissions.remove({origins:[$('site').value]});
 message(removed?'Đã thu hồi quyền lâu dài.':'Không có quyền lâu dài cần thu hồi.');
};
