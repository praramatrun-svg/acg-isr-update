const GAS_URL = process.env.PUBLIC_APPS_SCRIPT_URL;
export async function relay(action, data) {
 if(!GAS_URL || !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(GAS_URL)) {
  return {status:503,body:{success:false,message:'ยังไม่ได้ตั้งค่า PUBLIC_APPS_SCRIPT_URL'}};
 }
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),22000);
 try {
  const response=await fetch(GAS_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...data,action}),redirect:'follow',signal:controller.signal});
  const txt=await response.text();let body;
  try {body=JSON.parse(txt)}catch {throw new Error('Google Apps Script ไม่ได้ส่ง JSON กลับมา (HTTP '+response.status+')')}
  if(!response.ok)throw new Error(body.message || 'Apps Script HTTP '+response.status);
  return {status:200,body};
 }catch(e){console.error('public survey API:',e);return {status:502,body:{success:false,uncertain:e.name==='AbortError',message:e.name==='AbortError'?'ยังไม่สามารถยืนยันผลการบันทึกได้ กรุณาตรวจสอบสถานะก่อนส่งซ้ำ':'การเชื่อมต่อแบบสำรวจขัดข้อง'}};}
 finally{clearTimeout(timer)}
}
