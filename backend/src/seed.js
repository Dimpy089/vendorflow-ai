import 'dotenv/config';
import mongoose from 'mongoose';import bcrypt from 'bcryptjs';import User from './models/User.js';import Vendor from './models/Vendor.js';import Activity from './models/Activity.js';import {verifyVendor} from './services/verificationService.js';
await mongoose.connect(process.env.MONGODB_URI);
const email='admin@vendorflow.demo';
const admin=await User.findOneAndUpdate({email},{name:'Alex Morgan',email,password:await bcrypt.hash('VendorFlow@123',12),role:'admin'},{upsert:true,new:true,setDefaultsOnInsert:true});
if(await Vendor.countDocuments()===0){
 const samples=[
 {companyName:'Northstar Components',legalName:'Northstar Components Private Limited',contactName:'Priya Sharma',email:'priya@northstar.example',phone:'+91 98765 43210',country:'India',address:'Gurugram, Haryana',businessType:'Private Limited',taxId:'06AABCU9603R1ZM',taxIdType:'GSTIN',bank:{accountHolder:'Northstar Components Private Limited',accountNumber:'123456789012',ifsc:'HDFC0001234',bankName:'HDFC Bank'},documents:[{type:'incorporation',originalName:'incorporation.pdf',filename:'seed-incorporation.pdf'},{type:'tax_certificate',originalName:'gst-certificate.pdf',filename:'seed-gst.pdf'},{type:'bank_proof',originalName:'cancelled-cheque.pdf',filename:'seed-cheque.pdf'}]},
 {companyName:'BluePeak Logistics',legalName:'BluePeak Logistics LLP',contactName:'Rahul Mehta',email:'rahul@bluepeak.example',phone:'+91 99887 76655',country:'India',address:'Jaipur, Rajasthan',businessType:'LLP',taxId:'08ABCDE1234F1Z5',taxIdType:'GSTIN',bank:{accountHolder:'BluePeak Logistics',accountNumber:'222233334444',ifsc:'ICIC0000456',bankName:'ICICI Bank'},documents:[{type:'incorporation',originalName:'llp-certificate.pdf',filename:'seed-llp.pdf'}]},
 {companyName:'Cedar Labs',legalName:'Cedar Labs Private Limited',contactName:'Ananya Rao',email:'ananya@cedarlabs.example',phone:'+91 90000 12345',country:'India',address:'Bengaluru, Karnataka',businessType:'Private Limited',taxId:'29ABCDE1234F1Z5',taxIdType:'GSTIN',bank:{accountHolder:'Cedar Labs Services',accountNumber:'333344445555',ifsc:'SBIN0001234',bankName:'SBI'},documents:[{type:'incorporation',originalName:'incorporation.pdf',filename:'seed-cedar.pdf'},{type:'tax_certificate',originalName:'gst.pdf',filename:'seed-cedar-gst.pdf'},{type:'bank_proof',originalName:'cheque.pdf',filename:'seed-cedar-bank.pdf'}]}
 ];
 for(const data of samples){
  const result=verifyVendor({...data,_duplicateFound:false});
  const v=await Vendor.create({...data,status:result.status,riskLevel:result.riskLevel,verificationScore:result.score,checks:result.checks,issues:result.issues,submittedBy:admin._id,reviewedBy:admin._id,reviewedAt:new Date()});
  await Activity.create({vendor:v._id,actor:admin._id,action:'submission_received',description:`Demo vendor seeded with ${result.status} outcome`,metadata:{status:result.status,score:result.score}});
 }
}
console.log('Seed complete. Login: admin@vendorflow.demo / VendorFlow@123');await mongoose.disconnect();
