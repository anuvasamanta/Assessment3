const mongoose=require('mongoose')

const userSchema = mongoose.Schema({
    profile: {
        type: String,
        require: true
    },
    name: {
        type: String,
        require: true
    },
    email: {
        type: String,
        require: true
    },
    password: {
        type: String,
        require: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    is_verified: {
        type: Boolean,
        default: false
    }
})

module.exports=mongoose.model('user',userSchema)