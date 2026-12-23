// Runs in Chrome's isolated world, with no access to the pairing code.
function onPage(command,step){
 const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.disabled;
 const label=e=>(e.getAttribute('aria-label')||e.innerText||e.placeholder||e.title||'').trim().slice(0,100);
 const kind=e=>e.matches('input')?'search':e.matches('a')?'link':'button';
 const clean=s=>s.replace(/[\w.+-]+@[\w.-]+\.[\w]+/g,'[email]').replace(/sk-[\w-]{12,}/g,'[khóa]').replace(/\d{8,}/g,'[số]');
 if(command==='read'){
  const selected=getSelection().toString().trim();
  const nodes=step&&!selected?[...document.querySelectorAll('a[href],button,[role=button]:not(input),input[type=search]')].filter(e=>visible(e)&&label(e)&&!e.closest('[contenteditable],form:has(input[type=password])')).slice(0,60):[];
  const controls=nodes.map((e,i)=>({id:i+1,kind:kind(e),label:clean(label(e))}));
  globalThis.skyVI={nodes,url:location.href,labels:nodes.map(label),links:nodes.map(e=>e.href)};
  return {source:selected?'Đoạn chọn':'Văn bản trang',text:clean((selected||document.body.innerText).slice(0,9000)),controls};
 }
 const saved=globalThis.skyVI;
 if(!saved||location.href!==saved.url)return false;
 delete globalThis.skyVI;
 const {action,id,value}=step;
 if(['down','up'].includes(action)){scrollBy({top:innerHeight*.8*(action==='up'?-1:1),behavior:'smooth'});return true}
 const i=id-1,e=saved.nodes[i];
 if(!e?.isConnected||!visible(e)||saved.labels[i]!==label(e)||saved.links[i]!==e.href)return false;
 if(action==='highlight'){
  e.scrollIntoView({block:'center',behavior:'smooth'});
  e.animate([{outline:'4px solid #155cff',outlineOffset:'4px'},{outline:'4px solid #11cddd',outlineOffset:'8px'}],{duration:650,iterations:6,direction:'alternate'});return true;
 }
 if(action==='fill'&&e.matches('input[type=search]')&&!e.readOnly&&!e.value&&value.length<=250){
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,value);
  e.dispatchEvent(new Event('input',{bubbles:true}));return true;
 }
 if(action==='click'&&!e.closest('form')&&!e.form&&!e.hasAttribute('download')&&
 (e.matches('button,[role=button]')||e.matches('a[href]')&&e.origin===location.origin)&&
 (!e.closest('a')||e.closest('a').origin===location.origin)&&
 !/delete|remove|pay|buy|send|submit|xóa|xoá|gửi|mua|thanh toán|đăng nhập|log ?in|đặt hàng/i.test(label(e))){
  e.click();return true;
 }
 return false;
}
