import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
const cookieOptions=()=>({httpOnly:true,secure:process.env.COOKIE_SECURE==='true',sameSite:'lax',maxAge:7*24*60*60*1000});
export async function register(req,res){
 const {name,email,password}=req.body;
 if(!name||!email||!password||password.length<8)throw new AppError('Name, valid email, and password (8+ characters) are required',400);
 if(await User.exists({email:email.toLowerCase()}))throw new AppError('An account with this email already exists',409);
 const user=await User.create({name,email,password:await bcrypt.hash(password,12),role:'admin'});
 const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'});
 res.cookie('token',token,cookieOptions()).status(201).json({success:true,data:{user:{id:user._id,name:user.name,email:user.email,role:user.role}}});
}
export async function login(req,res){
 const {email,password}=req.body;
 const user=await User.findOne({email:email?.toLowerCase()}).select('+password');
 if(!user||!await bcrypt.compare(password||'',user.password))throw new AppError('Incorrect email or password',401);
 const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'});
 res.cookie('token',token,cookieOptions()).json({success:true,data:{user:{id:user._id,name:user.name,email:user.email,role:user.role}}});
}
export async function logout(req,res){res.clearCookie('token',{httpOnly:true,sameSite:'lax',secure:process.env.COOKIE_SECURE==='true'}).json({success:true,message:'Signed out'});}
export async function me(req,res){res.json({success:true,data:{user:{id:req.user._id,name:req.user.name,email:req.user.email,role:req.user.role}}});}