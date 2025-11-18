const express = require('express')
const EjsController = require("../controllers/EjsController")
const UserAuthCheck = require("../middleware/UserAuthCheck")
const AdminAuthCheck = require("../middleware/AdminAuthCheck")
const AuthCheck = require('../middleware/AuthCheck')
const route = express.Router();

route.get('/', EjsController.homePage)
route.get('/register', EjsController.register)
route.get('/login', EjsController.login)
route.get('/dashboard', UserAuthCheck, EjsController.userDashboard)
route.get("/blogs/create", AuthCheck, EjsController.createBlog)
route.get("/blogs/edit/:id", AuthCheck, EjsController.editBlog)
route.get('/admin/dashboard', AdminAuthCheck, EjsController.adminDashboard)
module.exports = route