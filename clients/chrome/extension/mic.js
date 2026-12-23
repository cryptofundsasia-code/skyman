document.getElementById('allow').onclick=async()=>{
 const note=document.getElementById('note');
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  stream.getTracks().forEach(t=>t.stop());
  note.textContent='Đã cấp quyền. Đóng tab này, quay lại trang cần điều khiển và bấm Bật mic.';
 }catch{note.textContent='Kiểm tra thiết bị, quyền micro trong Chrome và hệ điều hành.'}
};
