const {Genre,validate} = require('../models/genre');

const mongoose = require('mongoose');
const express = require('express');
const router = express.Router();
const auth=require('../middleware/auth')
const admin=require('../middleware/admin')
const validateObjectId=require('../middleware/validateObjectId')
//option 1
// router.get('/', async (req,res,next) => {
//   try{
//   const genres = await Genre.find().sort('name');
//   res.send(genres);
//   }
//    catch(ex){
//     //500 interval server error
    
//     next(ex)//to pass control to next middleware
//     //  funciton in the request processing pipeline
//   }

//   });
//we add middleware here because only authenticated users can post new genres
//option 2
// function asyncMiddleware(handler){
//   return async (req,res,next)=>{//standard express route handler
//     try{
//     await handler(req,res)
    
//     }
//     catch(ex){
//       next(ex)
//     }

//   }}
// router.get('/',asyncMiddleware(async(req,res)=>{//async(req,res) jest referencją fo funckji, którą asyncmiddleware przecohwuje w parametrze handler
//   const genres=await Genre.find().sort('name');
//   res.send(genres)
// }))
//without because of express-async-errors
router.get('/',async(req,res)=>{//async(req,res) jest referencją fo funckji, którą asyncmiddleware przecohwuje w parametrze handler
  //throw new Error('Could not get genres');
  const genres=await Genre.find().sort('name');
  res.send(genres)
})
router.post('/', auth,async (req, res) => {
  
  const { error } = validate(req.body); 
  if (error) return res.status(400).send(error.details[0].message);

  let genre = new Genre({ name: req.body.name });
  genre = await genre.save();
  
  res.send(genre);
});

router.put('/:id', [auth,admin,validateObjectId], async (req, res) => {
  const { error } = validate(req.body); 
  if (error) return res.status(400).send(error.details[0].message);

  const genre = await Genre.findByIdAndUpdate(req.params.id, { name: req.body.name }, {
    new: true
  });

  if (!genre) return res.status(404).send('The genre with the given ID was not found.');
  
  res.send(genre);
});
//two middleware functions will be apllied : []
router.delete('/:id',[auth,admin,validateObjectId], async (req, res) => {
  const genre = await Genre.findByIdAndDelete(req.params.id);

  if (!genre) return res.status(404).send('The genre with the given ID was not found.');

  res.send(genre);
});

router.get('/:id', validateObjectId,async (req, res) => {
  // if (!mongoose.Types.ObjectId.isValid(req.params.id)){
  //   return res.status(404).send('Invalid id')
  // }
  const genre = await Genre.findById(req.params.id);

  if (!genre) return res.status(404).send('The genre with the given ID was not found.');

  res.send(genre);
});

module.exports = router;