const config=require('config')
module.exports=function(){
    if(!config.get('jwtPrivateKey')){
    // console.error('Fatal error: jwtPrivateKey is not defined')
    // process.exit(1);
    throw new Error('Fatal error: jwtPrivateKey is not defined')
    //throw 'error' <- this string will not give a stack trace like error object does
}
}