import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
const secret = process.env.AUTH_SECRET;
if (!secret || secret.length < 32) throw new Error('AUTH_SECRET must be at least 32 characters');
const key = new TextEncoder().encode(secret);
export async function makeSession(user:{id:string;role:string}) {
 const token=await new SignJWT({role:user.role}).setProtectedHeader({alg:'HS256'}).setSubject(user.id).setIssuedAt().setExpirationTime('7d').sign(key);
 (await cookies()).set('divuz_session',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:60*60*24*7});
}
export async function getSession(){
 const token=(await cookies()).get('divuz_session')?.value; if(!token)return null;
 try {const {payload}=await jwtVerify(token,key);return {id:String(payload.sub),role:String(payload.role)};}catch{return null;}
}
export async function requireAdmin(){const s=await getSession();if(!s||s.role!=='ADMIN')return null;return s;}
