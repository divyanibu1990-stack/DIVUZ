import { createHash, randomInt, timingSafeEqual } from 'crypto';
import { db } from './db';
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
export async function sendOtp(phone:string){
 const key=process.env.MSG91_AUTH_KEY, template=process.env.MSG91_TEMPLATE_ID;
 if(!key||!template) throw new Error('OTP provider is not configured. Set MSG91 credentials.');
 const recent=await db.otpAttempt.count({where:{phone,createdAt:{gt:new Date(Date.now()-15*60*1000)}}});
 if(recent>=3) throw new Error('Too many OTP requests. Please try again in 15 minutes.');
 const otp=String(randomInt(100000,1000000));
 await db.otpAttempt.updateMany({where:{phone,consumed:false},data:{consumed:true}});
 await db.otpAttempt.create({data:{phone,otpHash:hash(otp),expiresAt:new Date(Date.now()+5*60*1000)}});
 const res=await fetch('https://control.msg91.com/api/v5/otp',{method:'POST',headers:{'Content-Type':'application/json','authkey':key},body:JSON.stringify({template_id:template,mobile:`91${phone}`,otp})});
 if(!res.ok) throw new Error('OTP provider rejected the request');
}
export async function verifyOtp(phone:string,otp:string){
 const row=await db.otpAttempt.findFirst({where:{phone,consumed:false,expiresAt:{gt:new Date()}},orderBy:{createdAt:'desc'}});
 if(!row||row.attempts>=5)return false;
 const a=Buffer.from(row.otpHash),b=Buffer.from(hash(otp));
 const ok=a.length===b.length&&timingSafeEqual(a,b);
 await db.otpAttempt.update({where:{id:row.id},data:{attempts:{increment:1},consumed:ok}});
 return ok;
}
