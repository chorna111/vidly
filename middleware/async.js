//async middleware function (dont need it because of express-async-middleware)
function asyncMiddleware(handler){
  return async (req,res,next)=>{//standard express route handler
    try{
    await handler(req,res)
    
    }
    catch(ex){
      next(ex)
    }

  }}
module.exports=asyncMiddleware