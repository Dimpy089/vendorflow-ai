import express from 'express';
import cors from 'cors';
import path from 'path';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';
import {notFound,errorHandler} from './middleware/error.js';
const app=express();
app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));
app.use(cors({origin:process.env.CLIENT_URL||'http://localhost:5173',credentials:true}));
app.use(express.json({limit:'1mb'}));app.use(express.urlencoded({extended:true}));app.use(cookieParser());
if(process.env.NODE_ENV!=='test')app.use(morgan('dev'));
app.get('/api/health',(req,res)=>res.json({success:true,message:'VendorFlow API operational',timestamp:new Date().toISOString()}));
app.use('/api/auth',rateLimit({windowMs:15*60*1000,max:100}),authRoutes);
app.use('/api/vendors',vendorRoutes);
app.use(express.static(path.resolve('frontend/dist')));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.resolve('frontend/dist/index.html'));
});
app.use(notFound);
app.use(errorHandler);
export default app;