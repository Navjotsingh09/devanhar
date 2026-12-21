'use server'

import { createClient as sessionClient } from '@/lib/supabase/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'

type Kind = 'acceptance' | 'confirmation'
function template(kind: Kind) {
 const greeting = 'Waheguru Ji Ka Khalsa,\nWaheguru Ji Ki Fateh Ji,\n\n'
 const signoff = '\n\nWith Maharaj’s Kirpa, we look forward to embarking on this journey of learning, reflection and spiritual growth together.\n\nKind regards,\nSikhi Vidyala Team\nDevanhaar'
 return kind === 'acceptance' ? {
 subject: 'Your place at Part-Time Online Sikhi Vidyala 2027',
 text: greeting + 'Congratulations! We are delighted to inform you that your application for the Part-Time Online Sikhi Vidyala 2027 has been successful.\n\nWe look forward to supporting you on your journey of developing your Sikhi knowledge, deepening your understanding of Gurbani and building your confidence to share these teachings with others.\n\nTo secure your place on the programme, please complete your payment using the link below.\n\nCourse Details:\nStart date: January 2027\nWeekly online sessions: Tuesdays, 6:30–8:30pm (UK time)\nOnline course fee: £250 (excluding in-person residential weekends)\n\nPayment Link:\nhttps://www.nowdonate.com/checkout/gip6p7v86iu0gd48f107\n\nPayment Deadline: 1st January 2027\nPlease use the email address from your application. If you need flexibility with payment, please reply privately before paying.\n\nFurther information regarding the programme, Google Classroom access and course preparation will be shared in due course.' + signoff
 } : {
 subject: 'Payment confirmed — Part-Time Online Sikhi Vidyala 2027',
 text: greeting + 'Thank you. We have verified your full £250 online course fee for the Part-Time Online Sikhi Vidyala 2027. Your course payment is complete and your place is secured. In-person residential weekends are not included.\n\nFurther information regarding the programme, Google Classroom access and course preparation will be shared in due course. This is a programme payment confirmation, not a payment-provider receipt.' + signoff
 }
}
async function context() {
 const session = await sessionClient()
 const {data:{user},error} = await session.auth.getUser()
 if(error || !user) throw new Error('Unauthorized')
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY
 if(!url || !key) throw new Error('Email service unavailable')
 return { db:createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}), staff:user.id }
}
function valid(student:string,kind:Kind,version:number) {
 return typeof student==='string' && /^\d{1,18}$/.test(student) && ['acceptance','confirmation'].includes(kind) && Number.isSafeInteger(version) && version>0
}
export async function feeEmailHistory(student:string) {
 try {
  if(typeof student!=='string'||!/^\d{1,18}$/.test(student)) return null
  const {db,staff}=await context()
  const {data,error}=await db.rpc('vidyala_fee_email_2027',{op:'history',staff,student})
  return error||!Array.isArray(data)?null:data
 }catch{return null}
}
export async function previewFeeEmail(student:string,kind:Kind,version:number) {
 try {
  if(!valid(student,kind,version)) return null
  const {db,staff}=await context()
  const {data,error}=await db.rpc('vidyala_fee_email_2027',{op:'preview',staff,student,mail_kind:kind,version})
  if(error||!data?.recipient)return null
  return {recipient:String(data.recipient),...template(kind)}
 }catch{return null}
}
export async function sendFeeEmail(student:string,kind:Kind,version:number,recipient:string,confirmed:boolean) {
 if(!valid(student,kind,version)||confirmed!==true||typeof recipient!=='string'||!process.env.RESEND_API_KEY)return 'Email not sent. Check the confirmation and email configuration.'
 try {
  const {db,staff}=await context()
  const args={staff,student,mail_kind:kind,version,expected_email:recipient}
  const claim=await db.rpc('vidyala_fee_email_2027',{op:'claim',...args})
  if(claim.error||!claim.data?.recipient)return 'Not sent: refresh the payment record and email history. This email may already have been attempted.'
  let provider:string|null=null
  try{
   const result=await new Resend(process.env.RESEND_API_KEY).emails.send({
    from:'Karnjit Kaur <Karnjit.Kaur@devanhaar.com>',replyTo:'Karnjit.Kaur@devanhaar.com',
    to:String(claim.data.recipient),...template(kind)
   },{idempotencyKey:'vidyala-2027/'+student+'/'+kind})
   if(!result.error && result.data?.id)provider=result.data.id
  }catch{}
  const finished=await db.rpc('vidyala_fee_email_2027',{op:provider?'sent':'needs_review',...args,provider_id:provider})
  if(finished.error||!provider)return 'Delivery needs review. Do not resend until an administrator checks Resend and the email history.'
  return 'Email accepted by the email provider. Check history for its reference.'
 }catch{return 'Email result uncertain. Check history before taking further action.'}
}
