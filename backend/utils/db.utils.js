const mongoose = require('mongoose')
const connectDB = async() =>{
  try{
    const connect = await mongoose.connect(process.env.MONGO_URL);
    console.log(`Base de datos conectada con exito!, ${connect.connection.host}`)
  }
  catch(error){
    console.log('No se ha logrado conectar a la base de datos ', error.message);
    process.exit(1);
  }
}

module.exports = {connectDB};