const winston = require('winston')
// require('winston-mongodb')
require('express-async-errors')
const {format} = require('winston');
const logger=winston.createLogger({
    level:'info',
    transports: [
    new winston.transports.Console( {format: format.combine(
        format.colorize(),     
        format.prettyPrint(), 
        format.simple()   
        )   
    }), 
    new winston.transports.File({ filename: 'logfile.log' }),
    // new winston.transports.MongoDB({ db: 'mongodb://localhost/vidly', level: 'info' })
  ],
  exceptionHandlers:[
    new winston.transports.File({ filename: 'uncaughtExceptions.log' })
  ]
})

module.exports=logger
// module.exports = function () {
//   // НОВИЙ спосіб обробки винятків
//   winston.exceptions.handle(
//     new winston.transports.File({ filename: 'uncaughtExceptions.log' })
//   )

//   // Якщо відбувається необроблений Promise rejection → кидаємо як виняток
//   process.on('unhandledRejection', (ex) => {
//     throw ex
//   })

//   // Лог у файл
//   winston.add(new winston.transports.File({ filename: 'logfile.log' }))

//   // Лог у MongoDB
//   winston.add(new winston.transports.MongoDB({
//     db: 'mongodb://localhost/vidly',
//     level: 'info'
//   }))
// }
