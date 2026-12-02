import mongoose from 'mongoose';
const documentSchema=new mongoose.Schema({
  type:{type:String,enum:['incorporation','tax_certificate','bank_proof','address_proof','compliance','other'],required:true},
  originalName:{type:String,required:true},filename:{type:String,required:true},mimeType:String,size:Number,
  uploadedAt:{type:Date,default:Date.now},status:{type:String,enum:['uploaded','verified','flagged'],default:'uploaded'}
},{_id:true});
const vendorSchema=new mongoose.Schema({
  vendorCode:{type:String,unique:true,index:true},
  companyName:{type:String,required:true,trim:true},
  legalName:{type:String,required:true,trim:true},
  contactName:{type:String,required:true,trim:true},
  email:{type:String,required:true,lowercase:true,trim:true},
  phone:{type:String,required:true,trim:true},
  country:{type:String,required:true,default:'India'},
  address:{type:String,required:true,trim:true},
  businessType:{type:String,enum:['Private Limited','Public Limited','LLP','Partnership','Sole Proprietorship','Other'],required:true},
  taxId:{type:String,required:true,trim:true,uppercase:true},
  taxIdType:{type:String,enum:['GSTIN','PAN','VAT','EIN','Other'],default:'GSTIN'},
  bank:{accountHolder:{type:String,required:true,trim:true},accountNumber:{type:String,required:true,trim:true,select:false},ifsc:{type:String,required:true,trim:true,uppercase:true},bankName:{type:String,required:true,trim:true}},
  documents:{type:[documentSchema],default:[]},
  status:{type:String,enum:['submitted','processing','approved','pending','rejected'],default:'submitted',index:true},
  riskLevel:{type:String,enum:['low','medium','high'],default:'medium'},
  verificationScore:{type:Number,min:0,max:100,default:0},
  checks:[{key:String,label:String,status:{type:String,enum:['passed','warning','failed','manual_review']},message:String,createdAt:{type:Date,default:Date.now}}],
  issues:[{code:String,severity:{type:String,enum:['info','warning','critical']},field:String,message:String,resolution:String}],
  reviewNotes:String,
  submittedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
  reviewedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
  reviewedAt:Date
},{timestamps:true});
vendorSchema.index({companyName:'text',legalName:'text',email:'text',vendorCode:'text'});
vendorSchema.pre('validate',function(next){if(!this.vendorCode)this.vendorCode=`VND-${Date.now().toString().slice(-7)}`;next();});
export default mongoose.model('Vendor',vendorSchema);