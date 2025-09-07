const {User}=require('../../models/user')
const request=require('supertest')
const {Genre}=require('../../models/genre')
//testing middleware and route handlers
describe('auth middleware',()=>{

    beforeEach(()=>{
         process.env.NODE_ENV = 'test';
            process.env.PORT = 0;    
            server=require('../../index')
        
    })
    afterEach(async()=>{
        await server.close()
        await Genre.deleteMany({});
        
        //await new Promise(resolve => server.close(resolve)); // poprawne zamknięcie

        
    })
    let token;
    const exec=()=>{
       return request(server)
        .post('/api/genres')
        .set('x-auth-token',token)
        .send({name:'genre1'})
       


    }
    beforeEach(()=>{
        token=new User().generateAuthToken()

    })

    it('should return 401 if no token is provided',async ()=>{
        token=''
        //token=null will be sent as a string in a http request, so result will be 400
        const res=await exec()
        expect(res.status).toBe(401)
    })

     it('should return 400 if no token is invalid',async ()=>{
        token='a'
        //token=null will be sent as a string in a http request, so result will be 400
        const res=await exec()
        expect(res.status).toBe(400)
    })

    it('should return 200 if no token is valid',async ()=>{
        
        const res=await exec()
        expect(res.status).toBe(200)
    })
})