const express = require('express');
const routerAuth = express.Router(); // Crea la instancia del router hijo

const User = require('../models/user.models.js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

routerAuth.post('/register', async (req, res) => {
    
    try{
        const {name,email,password,birthDate,userName} = req.body;
        
        if(!name || !email ||!password || !birthDate || !userName){
            return res.status(400).json({message: "Faltan datos por ingresar"})
        }
        //Validar que el usuario no esta registrado
        const UserExit = await User.findOne({email});
        if(UserExit){
            return res.status(400).json({message: "Usuario ya existe, debe poner otro mail"})
        }
        //Validar edad

        const birth = new Date(birthDate);
        const today = new Date();
        const age = today.getFullYear() - birth.getFullYear();
        if(age<18){
            return res.status(400).json({message: "Debes ser mayor de 18 años para acceder al sitio"})
        }

        //Encriptar contraseña

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt);


        //Crear y guardar usuario en la base de datos

        const userAdd = new User ({
            name,
            userName,
            email,
            password:hashedPassword,
            birthDate,
            balance:0
        });
        await userAdd.save();
        return res.status(200).json({message: "Usuario registrado con éxito"})

    }
    
    catch(error){
        console.log("Error al resgistrar usuario a la base de datos", error.message)
        return res.status(400).json({message:"Error interno no se pudo registrar el usuario de nombre"})
    }
    
});


routerAuth.post('/login', async (req,res) =>{

    try{
        const {email,password}= req.body;
        const UserFound = await User.findOne({email});
        if(!UserFound){
            return res.status(400).json({message: "Credenciales Inválidas"});
        }

        const isMatch = await bcrypt.compare(password,UserFound.password);
        if(!isMatch){
            return res.status(400).json({message: "Credenciales inválidas"});
        }


        const token = jwt.sign(
            {id: UserFound._id},  process.env.JWT_SECRET, {expiresIn: '1d'}
        );

        res.cookie('token', token, {
            httpOnly: true, //frontend no puede leer el token
            secure: false, //Cambiar a true si se trabajara con https
            maxAge: 24 * 60 * 60 * 1000 //cuanto dura esta cookie
        });

        res.status(200).json({
            message: `Bienvenido nuevamente ${UserFound.name}`,
            id: UserFound._id,
            balance: UserFound.balance,
            User:{
                name:UserFound.name,
                email:UserFound.email,
                balance:UserFound.balance
            }
        })
    }
    catch(error){
        console.log("Error al iniciar sesión", error.message)
        res.status(400).json({message:"Error interno del servidor"})
    }
    
})
module.exports = routerAuth;