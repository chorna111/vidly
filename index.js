const express = require('express');
const app = express();
const winston=require('winston')
const logger=require('./startup/logging')
require('./startup/logging')
require('./startup/routes')(app)//this returns a func so we pass an app as an argument
require('./startup/db')()
require('./startup/configuration')()
require('./startup/prod')(app)
const port = process.env.PORT || 3000;
const server=app.listen(port, () => logger.info(`Listening on port ${port}...`));
module.exports=server


// index.js




// const express = require('express');
// const app = express();
// const logger = require('./startup/logging');

// require('./startup/routes')(app);
// require('./startup/db')();
// require('./startup/configuration')();

// // Serwer odpalamy TYLKO poza testami
// if (process.env.NODE_ENV !== 'test') {
//   const port = process.env.PORT || 3000;
//   app.listen(port, () => logger.info(`Listening on port ${port}...`));
// }

// module.exports = app; // <-- ważne: eksportujemy app
