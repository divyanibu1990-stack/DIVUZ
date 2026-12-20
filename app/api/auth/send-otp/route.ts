import {NextResponse} from 'next/server';import {z} from 'zod';import {sendOtp} from '@/lib/otp';
const schema=z.object({phone:z.string().regex(/^[6-9]\d{9}$/)});
export async function POST(req:Request){try{const body=schema.parse(await req.json());await sendOtp(body.phone);return NextResponse.json({ok:true});}catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Invalid request'},{status:400});}}
