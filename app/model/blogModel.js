const mongoose = require('mongoose')

const blogSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        require: true
    },
    blogName: {
        type: String,
        require: true
    },
    image: {
        type: String,
        require: true
    },
    title: {
        type: String,
        require: true
    },
    description: {
        type: String,
        require: true
    }
}, {
    timeStamps: true
})

module.exports = mongoose.model('blog', blogSchema)