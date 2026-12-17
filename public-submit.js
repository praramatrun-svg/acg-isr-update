import { relay } from './_public-proxy.js';
export default async function handler(req,res) {
 if(req.method!=='POST')return res.status(405).json({success:false,message:'Method not allowed'});
 const payload=req.body && typeof req.body==='object'?req.body:{};
 if(JSON.stringify(payload).length>30000)return res.status(413).json({success:false,message:'ข้อมูลยาวเกินกำหนด'});
 const result=await relay('publicSubmit',payload);
 return res.status(result.status).json(result.body);
}
