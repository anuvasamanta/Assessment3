const express=require('express')
const UserController=require("../controllers/UserController")
const uploads=require("../helper/MulterFile")
const AdminAuth=require("../middleware/AdminAuthCheck")
const UserAuth=require("../middleware/UserAuthCheck")
const route=express.Router();

route.post("/auth/register",uploads.single('profile'),UserController.register)
route.post("/auth/login",UserController.login)
route.get("/auth/user/logout",UserAuth,UserController.userLogout)
route.get("/auth/admin/logout",AdminAuth,UserController.adminLogout)
route.get("/users",AdminAuth,UserController.getUser)
route.get("/users/:id",AdminAuth,UserController.deleteUser)
module.exports=route