const express=require('express')

const router = express.Router();
const auth=require('../middleware/auth')
const {Rental} =require('../models/rental');
const {Movie} =require('../models/movie');

router.post('/',auth ,async(req,res)=>{
    if(!req.body.customerId) return res.status(400).send('customerId not provided')

    if(!req.body.movieId) return res.status(400).send('moviedId not provided')
    const rental=await Rental.lookup(req.body.customerId,req.body.movieId)
    if(!rental){
        return res.status(404).send('no rental found')
    }
    if(rental.dateReturned){return res.status(400).send('return already processed')}
    rental.return()
    // rental.dateReturned=new Date()

    // const days = moment().diff(rental.dateOut, 'days'); 
    // rental.rentalFee = days * rental.movie.dailyRentalRate; 
    await rental.save()
    await Movie.updateOne({_id:rental.movie._id},{
        $inc:{numberInStock:1}
    })


    return res.status(200).send(rental)
    
    //res.status(401).send('Unauthorized')

})
module.exports=router