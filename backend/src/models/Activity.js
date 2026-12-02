import mongoose from 'mongoose';
const activitySchema=new mongoose.Schema({
 vendor:{type:mongoose.Schema.Types.ObjectId,ref:'Vendor',required:true,index:true},
 actor:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
 action:{type:String,required:true},description:{type:String,required:true},
 metadata:{type:mongoose.Schema.Types.Mixed,default:{}}
},{timestamps:true});
export default mongoose.model('Activity',activitySchema);