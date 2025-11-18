const mongoose = require('mongoose')

const DatabaseConnection = async () => {
    try {
        const db = await mongoose.connect(process.env.MONGODB_URL);
        if (db) {
            console.log("mongodb connected successfully!");

        }
    } catch (error) {
        console.log("error to connect db!");

    }
}
module.exports = DatabaseConnection