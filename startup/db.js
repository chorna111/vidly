const winston=require('winston')
const mongoose = require('mongoose');
const config=require('config')
const logger=require('./logging')

module.exports=function(){
  const db=config.get('db')
mongoose.connect(config.get('db'))

  .then(() => logger.info(`Connected to ${db}...`))

}
