import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 vendor:{type:mongoose.Schema.Types.ObjectId,ref:'Vendor',required:true},
 recipient:{type:String,required:true},subject:{type:String,required:true},body:{type:String,required:true},
 channel:{type:String,enum:['in_app','email'],default:'in_app'},
 status:{type:String,enum:['queued','sent','failed'],default:'queued'},
 sentAt:Date,createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'}
},{timestamps:true});
export default mongoose.model('Notification',schema);