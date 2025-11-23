const express = require('express')
const router = express.Router();
const verifyToken = require('../middlewares/auth.middleware.js')
const User = require('../models/user.models.js')

router.get('/perfil', verifyToken, async(req,res) =>{
    try{
        const userFound = await User.findById(req.user.id).select('-password');
        if(!userFound){
        return res.status(400).json({message:"Usuario no encontrado"});
        }
        res.status(200).json(userFound);
    }
    catch(error){
        res.status(400).json({message:"Error al obtener perfil"})
    }
    
});

router.post('/logout', (req,res)=>{
    //BORRAR COOKIE
    res.cookie('token', '', {expires: new Date(0)})
    return res.status(200).json({message: "Sesión cerrada"})
})


router.post('/depositar',async(req,res)=>{

    try{
        const {monto} = req.body;
        const user = await User.findById(req.user.id);
        user.balance+= Number(monto);
        await user.save();

        res.status(200).json({message:"Déposito con exito", nuevoSaldo:user.balance});}
    catch(error){
        res.status(400).json({ message: "Error al depositar" });
    }
})
    
    

module.exports = router;