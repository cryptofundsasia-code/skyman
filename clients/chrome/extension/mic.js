document.getElementById('allow').onclick=async()=>{
 const note=document.getElementById('note');
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  stream.getTracks().forEach(t=>t.stop());
  note.textContent='Đã cấp quyền. Bấm Bật mic trong SkyMan, bật Tự động rồi nói “Mở trình duyệt VnExpress”. Bạn cũng có thể đóng tab này.';
 }catch{note.textContent='Kiểm tra thiết bị, quyền micro trong Chrome và hệ điều hành.'}
};
