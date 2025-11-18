const UserModel = require("../model/userModel")
const StatusCode = require("../helper/statusCode")
const hashedPassword = require("../helper/HashedPassword")
const ComparePassword = require("../helper/ComparePassword")
const jwt = require('jsonwebtoken')


class UserController {
    // register
    async register(req, res) {
        try {
            const { name, email, password } = req.body;
            if (!name || !email || !password) {
                return res.status(StatusCode.BAD_REQUEST).json({ message: "All fields are required!" })
            }

            const existingUser = await UserModel.findOne({ email });
            if (existingUser) {
                return res.status(StatusCode.BAD_REQUEST).json({ message: "User already exist" });
            }

            const profile = req.file ? req.file.path : null;
            if (!profile) {
                return res.status(StatusCode.BAD_REQUEST).json({ message: "Profile is required" })
            }

            const HashedPassword = await hashedPassword(password);

            const newUser = new UserModel({
                name,
                email,
                password: HashedPassword,
                profile
            })

            const user = await newUser.save();
            res.redirect('/login');
            req.flash('success', 'User Registered Successfully')
            return res.status(StatusCode.CREATED).json({
                message: 'User Registered Successfully',
                data: user
            })
        } catch (error) {
            return res.status(StatusCode.BAD_REQUEST).json({
                message: 'User Registered failed'
            })
        }
    }
    // login
    async login(req, res) {
        try {
            const { password, email } = req.body;

        
            if (!email || !password) {
                req.flash("error", "All fields are required");
                return res.redirect("/login");
            }

            
            const user = await UserModel.findOne({ email });
            const isMatch = user && (await ComparePassword(password, user.password));

            if (!user || !isMatch) {
                req.flash("error", "Invalid email or password");
                return res.redirect("/login");
            }

            // Decide token and cookie
            let jwtSecret;
            let cookieName;

            if (user.role === "admin") {
                jwtSecret = process.env.JWT_SECRET_ADMIN || "hellowelcomeAdmin123456";
                cookieName = "adminToken";
            } else if (user.role === "user") {
                jwtSecret = process.env.JWT_SECRECT || "hellowelcometowebskittersacademy123456";
                cookieName = "userToken";
            } else {
                req.flash("error", "User role not found");
                return res.redirect("/login");
            }

            // token
            const token = jwt.sign(
                {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                },
                jwtSecret,
                { expiresIn: "60m" }
            );

            res.cookie(cookieName, token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax"
            });

            req.flash("success", "Login successful!");

            return res.redirect("/");
            

        } catch (error) {
            console.error("Login error:", error);

            req.flash("error", "Internal server error");
            return res.redirect("/login");
        }
    }
    // user logout
    async userLogout(req, res) {
        res.clearCookie('userToken');
        req.flash('success', 'User logout successfully!');
        return res.redirect('/');
    }
    // admin logout
    async adminLogout(req, res) {
        res.clearCookie('adminToken');
        req.flash('success', 'Admin logout successfully!');
        return res.redirect('/');
    }
    // get all users
    async getUser(req, res) {
        try {
            const users = await UserModel.find({ role: "user" });
            if (users.length === 0) {
                return res.status(StatusCode.NOT_FOUND).json({ message: "No users found!" })
            }
            res.render('userList', {
                title: "users", users: users, userCount: users.length, success: req.flash('success'),
                error: req.flash('error'),
            })
        } catch (error) {
            return res.status(StatusCode.BAD_REQUEST).json({ message: "Error occurs!" })
        }
    }
    // delete user
    async deleteUser(req, res) {
        try {
            const id = req.params.id;
            const data = await UserModel.findById(id);
            if (!data) {
                return res.status(StatusCode.NOT_FOUND).json({ message: "Id in found!" })
            }
            if (data.image) {
                fs.unlinkSync(data.image)
            }

            const user = await UserModel.findByIdAndDelete(id);
            if (!user) {
                return res.status(StatusCode.BAD_REQUEST).json({
                    success: false,
                    message: `User not find`,
                });
            }
            res.redirect('/api/users')
            return res.flash('success', 'User deleted deleted.')
            // return res.status(StatusCode.OK).json({
            //     success: true,
            //     message: `User deleted deleted.`,
            //     data: blog,
            // });
        } catch (error) {
            return res.status(StatusCode.BAD_REQUEST).json({
                success: false,
                message: error.message,
            });
        }
    }
}
module.exports = new UserController