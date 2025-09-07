const request=require('supertest')
const {Genre}=require('../../models/genre');
const {User}=require('../../models/user');
const { default: mongoose } = require('mongoose');
;
let server;

describe('/api/genres',()=>{

    beforeEach(()=>{
           process.env.NODE_ENV = 'test';
            process.env.PORT = 0;    
        server=require('../../index') })
    afterEach(async ()=>{
        await server.close(),
        await Genre.deleteMany({});

     })

    describe('PUT /id',()=>{

        let token;
        let id;
        let newName;
        let genre;
        beforeEach(async ()=>{
            genre=new Genre({name:'newgenre'})
            await genre.save()
            token=new User({isAdmin:true}).generateAuthToken()
            id=genre._id
            newName='uodatedName'

//
        })
        it('should return 401 if client not logged in',async()=>{
            token=''
            const res=await request(server)
            .put('/api/genres/'+id)
            .set('x-auth-token',token)
            .send({name:newName})
            expect(res.status).toBe(401)
        })

        it('should return 400 if genre is more than 50 char',async()=>{
           
            const res=await request(server)
            .put('/api/genres/'+id)
            .set('x-auth-token',token)
            .send({name:new Array(52).join('a')})
            expect(res.status).toBe(400)
        })
         it('should return 403 if client not admin',async ()=>{
            token=new User({isAdmin:false}).generateAuthToken()
            const  res=await request(server)
            .put('/api/genres/'+id)
            .set('x-auth-token',token)
            .send({name:newName})
            expect(res.status).toBe(403)
   
        })

           it('should return 400 if genre is less than 3 char',async()=>{
           
            const res=await request(server)
            .put('/api/genres/'+id)
            .set('x-auth-token',token)
            .send({name:'11'})
            expect(res.status).toBe(400)
        })

        it('should return 404 if id is incorrect',async()=>{
            id='12'
           
            const res=await request(server)
            .put('/api/genres/'+id)
            .set('x-auth-token',token)
            .send({name:'gerne12'})
            expect(res.status).toBe(404)
        })


        it('should return 404 if genre with the given id doesnt exist',async()=>{
            id=new mongoose.Types.ObjectId()
           
            const res=await request(server)
            .put('/api/genres/'+id)
            .set('x-auth-token',token)
            .send({name:'gerne12'})
            expect(res.status).toBe(404)
        })
        it('should update the genre if input is valid',async ()=>{
            const res=await request(server)
            .put('/api/genres/'+id)
            .set('x-auth-token',token)
            .send({name:newName})
            const updatedGenre=await Genre.findById(genre._id)
            expect(updatedGenre.name).toBe(newName)
        })

        it('should update return the updated genre if input is valid',async ()=>{
            const res=await request(server)
            .put('/api/genres/'+id)
            .set('x-auth-token',token)
            .send({name:newName})
            const updatedGenre=await Genre.findById(genre._id)
            expect(updatedGenre).toHaveProperty('_id')
            expect(updatedGenre).toHaveProperty('name',newName)

        })
    })


    describe('DELETE /:ID',()=>{
        let genre;
        let token;
        let id;
        beforeEach(async()=>{
            genre=new Genre({name:'genre1'})
            await genre.save()
            id=genre._id
            token=new User({isAdmin:true}).generateAuthToken()


        })
        it('should return 401 if client not logged in',async ()=>{
            token=''
            const  res=await request(server)
            .delete('/api/genres/'+id)
            .set('x-auth-token',token)
            .send()
            expect(res.status).toBe(401)
   
        })
        it('should return 403 if client not admin',async ()=>{
            token=new User({isAdmin:false}).generateAuthToken()
            const  res=await request(server)
            .delete('/api/genres/'+id)
            .set('x-auth-token',token)
            .send()
            expect(res.status).toBe(403)
   
        })


        it('should return 404 if id is incorrect',async ()=>{
            id='12'
            const  res=await request(server)
            .delete('/api/genres/'+id)
            .set('x-auth-token',token)
            .send()
            expect(res.status).toBe(404)
   
        })

        it('should return 404 if the genre with this id is does not exist',async ()=>{
            id=new mongoose.Types.ObjectId()
            const  res=await request(server)
            .delete('/api/genres/'+id)
            .set('x-auth-token',token)
            .send()
            expect(res.status).toBe(404)
   
        })

        it('should return genre if input valid',async ()=>{
           
            const  res=await request(server)
            .delete('/api/genres/'+id)
            .set('x-auth-token',token)
            .send()
            expect(res.status).toBe(200)
            expect(res.body).toHaveProperty('_id',genre._id.toHexString())
            expect(res.body).toHaveProperty('name', genre.name);
   
        })

        it('should return delete genre if input valid',async ()=>{
           
            const  res=await request(server)
            .delete('/api/genres/'+id)
            .set('x-auth-token',token)
            .send()
            expect(res.status).toBe(200)
            const genreInDb=await Genre.findById(genre._id)
            expect(genreInDb).toBeNull()
   
        })
    })


    describe('GET / ',()=>{
        it('should return all genres',async ()=>{
            await Genre.collection.insertMany(
                [
                    {name:'genre1'},
                    {name:'genre2'},]
            )
            const res=await request(server).get('/api/genres')
            expect(res.status).toBe(200);
            expect(res.body.length).toBe(2);
            expect(res.body.some(g=>g.name==='genre1')).toBeTruthy()
            expect(res.body.some(g=>g.name==='genre2')).toBeTruthy()
          

        })
    })
    describe('GET /:id',()=>{
        it('should return genre if id is valid',async()=>{
            const genre=new Genre({name:'genre1'});
            await genre.save();
            const res=await request(server).get('/api/genres/'+genre._id);

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('name',genre.name)
            
        })

        it('should return 404 if id is invalid',async()=>{
            const res=await request(server).get('/api/genres/507f1f77bcf86cd799439011');
            expect(res.status).toBe(404);
 
            
        })



    })
    describe('POST /',()=>{
        it('should return 401 if the client is not logged in',async()=>{
            const res=await request(server).post('/api/genres').send({name:'genre1'})
            expect(res.status).toBe(401)
        })

        it('should return 400(bad request) if genre is less than 5 char',async()=>{
            const token=new User().generateAuthToken()
            const res=await request(server)
            .post('/api/genres')
            .set('x-auth-token',token)
            .send({name:'1234'});
            expect(res.status).toBe(400)
        })


        it('should return 401 if the client is not logged in',async()=>{
            const res=await request(server).post('/api/genres').send({name:'genre1'})
            expect(res.status).toBe(401)
        })

        it('should return 400(bad request) if genre is more than 50 char',async()=>{
            const token=new User().generateAuthToken()
            const name=new Array(52).join('a')
            const res=await request(server)
            .post('/api/genres')
            .set('x-auth-token',token)
            .send({name:name});
            expect(res.status).toBe(400)
        })

         it('should save the genre if it is valid',async()=>{
            const token=new User().generateAuthToken()
            const res=await request(server)
            .post('/api/genres')
            .set('x-auth-token',token)
            .send({name:'genre1'});
           const genre=await Genre.find({name:'genre1'})
            expect(genre).not.toBeNull();
        })


         it('should save the genre if it is valid',async()=>{
            const token=new User().generateAuthToken()
            const res=await request(server)
            .post('/api/genres')
            .set('x-auth-token',token)
            .send({name:'genre1'});
           
            expect(res.body).toHaveProperty("_id");
            expect(res.body).toHaveProperty("name",'genre1');

        })


    })
})
 