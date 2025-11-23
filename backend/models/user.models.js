const mongoose = require('mongoose');
const userModel = new mongoose.Schema({
    name:{
        type: String,
        required:true,
    },
    userName:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique: true,
        lowercase: true,
        trim:true
    },
    password:{
        type: String,
        required:true,
    },
    birthDate:{
        type:Date,
        required:true
    },
    balance:{
        type:Number,
        default:0
    },
    createdAt:{
        type:Date,
        default: Date.now
    }
})

const User = mongoose.model('User', userModel);

module.exports = User;