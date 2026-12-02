import Notification from '../models/Notification.js';
import nodemailer from 'nodemailer';
export async function createVendorNotification({vendor,recipient,subject,body,createdBy}){
 let channel='in_app',status='queued',sentAt;
 if(process.env.SMTP_HOST&&process.env.SMTP_USER&&process.env.SMTP_PASS){
  try{
   const transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:Number(process.env.SMTP_PORT)===465,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});
   await transporter.sendMail({from:process.env.MAIL_FROM||process.env.SMTP_USER,to:recipient,subject,text:body});
   channel='email';status='sent';sentAt=new Date();
  }catch(error){console.error('Email delivery failed; keeping in-app notification:',error.message);}
 }
 return Notification.create({vendor,recipient,subject,body,createdBy,channel,status,sentAt});
}