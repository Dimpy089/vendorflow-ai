export function notFound(req,res,next){next(Object.assign(new Error(`Route not found: ${req.method} ${req.originalUrl}`),{statusCode:404}));}

export function errorHandler(err,req,res,next){
 const status=err.statusCode|| (err.name==='ValidationError'?400:err.name==='CastError'?404:err.code===11000?409:500);
 const message=err.code===11000?'A record with this value already exists':err.name==='ValidationError'?Object.values(err.errors).map(e=>e.message).join(', '):err.message||'Internal server error';
 if(process.env.NODE_ENV!=='production') console.error(err);
 res.status(status).json({success:false,message,details:err.details||undefined});
}