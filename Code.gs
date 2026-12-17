/** AutoCorp Public Insurance Survey - Standalone Apps Script (bind to intended sheet) */
const PUBLIC_TAB = 'PublicInsuranceResponses';
const TZ = 'Asia/Bangkok';
const HEADERS = ['วันที่บันทึก','รหัสอ้างอิง','ชื่อ','นามสกุล','เบอร์โทรศัพท์','ลำดับยานพาหนะ','ยี่ห้อ','รุ่น','ปีจดทะเบียน (ค.ศ.)','ปีจดทะเบียน (พ.ศ.)','ทะเบียนรถ','จังหวัด','ประเภทประกันภัยภาคสมัครใจ','บริษัทประกันภัย','เดือนหมดอายุ','ปีหมดอายุ (พ.ศ.)','สถานะ PDPA','ประเภทยานพาหนะ'];
function json_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
function doGet(){return json_({success:true,service:'AutoCorp Public Insurance Survey'});}
function doPost(e){
 try {
  const p=JSON.parse(e?.postData?.contents || '{}');
  if(p.action==='publicSubmit')return json_(submitPublicSurvey(p));
  if(p.action==='publicStatus')return json_(publicSubmissionStatus_(p));
  return json_({success:false,message:'Invalid public action'});
 }catch(err){console.error(err);return json_({success:false,message:'ไม่สามารถประมวลผลคำขอได้'});}
}
function setupPublicSurvey(){
 const ss=SpreadsheetApp.getActiveSpreadsheet();
 let sh=ss.getSheetByName(PUBLIC_TAB);
 if(!sh)sh=ss.insertSheet(PUBLIC_TAB);
 if(sh.getLastRow()===0) sh.getRange(1,1,1,HEADERS.length).setValues([HEADERS]);
 else if(HEADERS.some((h,i)=>sh.getRange(1,i+1).getDisplayValue().trim()!==h))throw new Error('หัวตารางเดิมไม่ตรง กรุณาตรวจสอบแท็บ '+PUBLIC_TAB);
 sh.setFrozenRows(1);sh.getRange('E:E').setNumberFormat('@');sh.getRange('K:K').setNumberFormat('@');
 return 'พร้อมใช้งาน: '+PUBLIC_TAB;
}
function sheet_(){const sh=SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PUBLIC_TAB);if(!sh)throw new Error('กรุณาเรียก setupPublicSurvey ก่อนใช้งาน');return sh;}
function safe_(v){let s=String(v??'').trim().slice(0,300);return /^[=+@\-\t\r]/.test(s)?"'"+s:s;}
function ref_(id){if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{12,80}$/.test(id))throw new Error('รหัสการส่งไม่ถูกต้อง');return 'ACG-PUB-'+id;}
function vehicleType_(v){if(['car','รถยนต์'].includes(String(v).toLowerCase()))return 'รถยนต์';if(['motorcycle','motorbike','bike','รถจักรยานยนต์','มอเตอร์ไซค์'].includes(String(v).toLowerCase()))return 'รถจักรยานยนต์';return '';}
function years_(v){const n=Number(v);if(!Number.isInteger(n))return ['',''];const y=n>2400?n-543:n;return y>=1900&&y<=2200?[String(y),String(y+543)]:['',''];}
function find_(sh,ref,phone){const n=sh.getLastRow();if(n<2)return null;const found=sh.getRange(2,2,n-1,1).createTextFinder(ref).matchEntireCell(true).findNext();if(!found)return null;const row=found.getRow();if(sh.getRange(row,5).getDisplayValue().replace(/\D/g,'')!==String(phone||'').replace(/\D/g,''))throw new Error('รหัสคำขอไม่ตรงกับเบอร์โทรศัพท์');return {success:true,saved:true,duplicate:true,refCode:ref,message:'ข้อมูลนี้บันทึกแล้ว'};}
function publicSubmissionStatus_(p){try{return find_(sheet_(),ref_(p.submissionId),p.phone)||{success:true,saved:false};}catch(e){console.error(e);return {success:false,message:'ตรวจสอบสถานะไม่ได้'};}}
function submitPublicSurvey(p){
 if(!p||typeof p!=='object')return {success:false,message:'ข้อมูลไม่ถูกต้อง'};
 let lock=null,locked=false;
 try{
  const ref=ref_(p.submissionId);
  const first=String(p.firstName||'').trim(),last=String(p.lastName||'').trim();
  const phone=String(p.phone||'').replace(/[\s-]/g,'');
  if(!first||!last||!/^0[0-9]{8,9}$/.test(phone))return {success:false,message:'กรุณากรอกชื่อ นามสกุล และเบอร์โทรศัพท์ให้ถูกต้อง'};
  if(p.pdpaConsent!==true)return {success:false,message:'กรุณายืนยันการรับทราบและให้ความยินยอม'};
  const noVehicle=p.hasCar===false;
  if(!Array.isArray(p.cars)||(noVehicle?p.cars.length!==0:p.cars.length<1||p.cars.length>20))return {success:false,message:'จำนวนยานพาหนะไม่ถูกต้อง'};
  const sh=sheet_(), now=new Date(),stamp=Utilities.formatDate(now,TZ,'dd/MM/yyyy HH:mm:ss');
  const rows=noVehicle?[[stamp,ref,safe_(first),safe_(last),phone,'0','ไม่มียานพาหนะ','','','','','','','','','','ยินยอม','ไม่มียานพาหนะ']]:p.cars.map((c,i)=>{
   const type=vehicleType_(c.vehicleType||c.type);
   if(!type||!c.brand||!c.model||!c.plate||!c.province||!c.insTier)throw new Error('กรุณากรอกข้อมูลยานพาหนะและประกันภัยให้ครบ');
   const [ce,be]=years_(c.year);if(!ce)throw new Error('ปีจดทะเบียนไม่ถูกต้อง');
   return [stamp,ref,safe_(first),safe_(last),phone,i+1,safe_(c.brand),safe_(c.model),ce,be,safe_(c.plate),safe_(c.province),safe_(c.insTier),safe_(c.insCompany),safe_(c.insMonth),safe_(c.insYear),'ยินยอม',type];
  });
  if(rows.some(r=>r.length!==HEADERS.length))throw new Error('จำนวนคอลัมน์ไม่ตรง');
  lock=LockService.getScriptLock();locked=lock.tryLock(5000);
  if(!locked)return {success:false,message:'ระบบมีผู้ใช้งานจำนวนมาก กรุณาลองอีกครั้ง'};
  const prev=find_(sh,ref,phone);if(prev)return prev;
  sh.getRange(sh.getLastRow()+1,1,rows.length,HEADERS.length).setValues(rows);
  SpreadsheetApp.flush();
  return {success:true,saved:true,refCode:ref,timestamp:stamp,message:'บันทึกข้อมูลสำเร็จ'};
 }catch(e){console.error(e);return {success:false,message:['กรุณากรอกข้อมูลยานพาหนะและประกันภัยให้ครบ','ปีจดทะเบียนไม่ถูกต้อง'].includes(e.message)?e.message:'ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบระบบ'};}
 finally{if(locked&&lock)lock.releaseLock();}
}
