const jwt = require('jsonwebtoken');


const verifytoken = (req,res,next) =>{
    //Buscar cookies en el navegador
    try{
        const token =req.cookies.token;
    
        if(!token){
            res.status(400).json({message:"Acceso denegado. No has iniciado sesión"})
        }


        const verified = jwt.verify(token,process.env.JWT_SECRET)

        req.user = verified;
        next();
    }

    catch(error){
        res.status(400).json({message:"TOKEN INVÁLIDO O EXPIRÓ"})
    }
    
};

module.exports = verifytoken;