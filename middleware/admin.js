module.exports=function(req,res,next){
    //will be executed after authorization middleware function
    // auth sets req.user
    if(!req.user.isAdmin) return res.status(403).send('Access denied')//forbidded
    //401 unauthorized - when they send invalid json web token trying to acces protected resource
    //if they provide valid json webtoken but not accessed - 403
    next()//route handler in this case


}