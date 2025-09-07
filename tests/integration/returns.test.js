const {Rental}=require('../../models/rental')
const mongoose=require('mongoose')
const request=require('supertest')
const {User}=require('../../models/user')
const {Movie}=require('../../models/movie')
const moment=require('moment')
describe('/api/returns',()=>{
    let server;
    let customerId;
    let movieId;
    let rental;
    let token;
    let movie;
     beforeEach(async ()=>{
        process.env.NODE_ENV = 'test';
        process.env.PORT = 0;    
        server=require('../../index') 
        customerId=new mongoose.Types.ObjectId()
        movieId=new mongoose.Types.ObjectId()
        movie=new Movie({
            _id:movieId,
            title:'123546',
            dailyRentalRate:2,
            genre:{name:'124556'},
            numberInStock:10
            
        })
        await movie.save()
        rental=new Rental({
            customer:{
                _id:customerId,
                name:'John Done',
                phone:'1234567',
            

            },
            movie:{
                _id:movieId,
                title:'movie title',
            dailyRentalRate:2}
        })
        await rental.save()
        })
    afterEach(async ()=>{
        await server.close()
        await Rental.deleteMany({})
        await Movie.deleteMany({})
    })
    it('shoould work',async ()=>{
        const result=await Rental.findById(rental._id)
        expect(result).not.toBeNull()
    })
     it('should return 401 if client not logged in',async ()=>{

        const res=await request(server)
        .post('/api/returns')
        .send({customerId:customerId,movieId:movieId})
        expect(res.status).toBe(401)
        
    })

    it('should return 400 if customerID not provided',async ()=>{
        token=new User().generateAuthToken()

        const res=await request(server)
        .post('/api/returns')
        .set('x-auth-token',token)
        .send({movieId:movieId})
        expect(res.status).toBe(400)
        
    })

    it('should return 400 if movie ID not provided',async ()=>{
        token=new User().generateAuthToken()

        const res=await request(server)
        .post('/api/returns')
        .set('x-auth-token',token)
        .send({customerId:customerId})
        expect(res.status).toBe(400)
        
    })

    it('should return 404 if no rental with this customer/movied ids founded',async ()=>{
        token=new User().generateAuthToken()
        await Rental.deleteMany({})
        const res=await request(server)
        .post('/api/returns')
        .set('x-auth-token',token)
        .send({customerId:customerId, movieId:movieId})
        expect(res.status).toBe(404)
        
    })

     it('should return 400 if the return s already processed',async ()=>{
        token=new User().generateAuthToken()
        rental.dateReturned=new Date()
        await rental.save()
        
   
        const res=await request(server)
        .post('/api/returns')
        .set('x-auth-token',token)
        .send({customerId:customerId, movieId:movieId})
        expect(res.status).toBe(400)
        
    })

    it('should return 200 if valid request',async ()=>{
        token=new User().generateAuthToken();
        const res=await request(server)
        .post('/api/returns')
        .set('x-auth-token',token)
        .send({customerId:customerId, movieId:movieId})
        expect(res.status).toBe(200)
        
    })


    it('should set the returnDate if input is valid',async ()=>{
        token=new User().generateAuthToken();
        const res=await request(server)
        .post('/api/returns')
        .set('x-auth-token',token)
        .send({customerId:customerId, movieId:movieId})
        const rentalInDb=await Rental.findById(rental._id)
        const diff=new Date()-rentalInDb.dateReturned;
        expect(rentalInDb.dateReturned).toBeDefined()
        expect(diff).toBeLessThan(10*1000)
        
    })

    it('it should calculate fee',async ()=>{
        token=new User().generateAuthToken();
        rental.dateOut=moment().add(-7,'days').toDate()
        await rental.save()
        const res=await request(server)
        .post('/api/returns')
        .set('x-auth-token',token)
        .send({customerId:customerId, movieId:movieId})
        const rentalInDb=await Rental.findById(rental._id)
      
        
        expect(res.status).toBe(200)
        expect(rentalInDb.rentalFee).toBe(14)
        
    })

    it('it should increase movie stock if input is valid',async ()=>{
        token=new User().generateAuthToken();
       
        const res=await request(server)
        .post('/api/returns')
        .set('x-auth-token',token)
        .send({customerId:customerId, movieId:movieId})
        const movieInDb=await Movie.findById(movieId)
        expect(res.status).toBe(200)
        expect(movieInDb.numberInStock).toBe(11)
        
    })
     it('it should return the rental in the body if the response',async ()=>{
        token=new User().generateAuthToken();
       
        const res=await request(server)
        .post('/api/returns')
        .set('x-auth-token',token)
        .send({customerId:customerId, movieId:movieId})
        const rentalInDb=await Rental.findById(movieId)
        expect(res.status).toBe(200)
        expect(res.body).toHaveProperty('dateOut')
        expect(res.body).toHaveProperty('dateReturned')
        expect(res.body).toHaveProperty('rentalFee')
        expect(res.body).toHaveProperty('customer')
        expect(res.body).toHaveProperty('movie')
        


        
    })





})






//return 404 if no rental found for this customer/movie
//return 400 if rental already processed

//return 200 if valid request
//set the return date
//calculate the rental fee(number of days*movie.dailyRentalRate)
//increase the stock
//return the rental in the boduy of the response