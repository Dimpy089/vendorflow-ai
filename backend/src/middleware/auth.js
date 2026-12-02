import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
export async function protect(req,res,next){
 try{
  const token=req.cookies?.token || req.headers.authorization?.replace(/^Bearer\s+/i,'');
  if(!token) throw new AppError('Please sign in to continue',401);
  const decoded=jwt.verify(token,process.env.JWT_SECRET);
  const user=await User.findById(decoded.id);
  if(!user) throw new AppError('Account no longer exists',401);
  req.user=user;next();
 }catch(err){next(err instanceof AppError?err:new AppError('Invalid or expired session',401));}
}
export const authorize=(...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():next(new AppError('You do not have permission to perform this action',403));