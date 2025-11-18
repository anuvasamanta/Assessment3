const BlogModel = require("../model/blogModel")
const StatusCode = require("../helper/statusCode")
class EjsController {
    // home page
    async homePage(req, res) {
        try {
            const blog = await BlogModel.aggregate([
                {
                    $lookup: {
                        from: 'users',
                        localField: 'userId',
                        foreignField: '_id',
                        as: 'userDetails'
                    }
                },
                { $unwind: '$userDetails' },
                {
                    $project: {
                        userId: 1,
                        user_name: '$userDetails.name',
                        image: 1,
                        blogName: 1,
                        title: 1,
                        description: 1
                    }
                }
            ])
            // console.log(blog);

            res.render('homePage', {
                title: "Home page",
                data: blog,
                success: req.flash('success'),
                error: req.flash('error'),
            })
        } catch (error) {
            console.error(error)
            return res.status(StatusCode.BAD_REQUEST).json({ message: "Error occurs!", error: error.message })
        }
    }
    // register page
    async register(req, res) {
        return res.render('register', {
            title: "Register_Page",
            success: req.flash('success'),
            error: req.flash('error'),
        })
    }
    // login
    async login(req, res) {
        return res.render('login', {
            title: "Login",
            success: req.flash('success'),
            error: req.flash('error'),
        })
    }
    // userDashboard
    async userDashboard(req, res) {
        try {
            const userId = req.user.id;
            // console.log(userId);

            const blogs = await BlogModel.find({ userId: userId });
            // console.log(blogs);

            return res.render('userDashboard', {
                title: 'Dashboard',
                blog: blogs,
                blogCount: blogs.length,
                success: req.flash('success'),
                error: req.flash('error'),
            });

        } catch (error) {
            console.log(error);
            return res.status(StatusCode.BAD_REQUEST).json({
                message: "Error occurred!"
            });
        }
    }

    // create blog
    async createBlog(req, res) {
        return res.render('addBlog', {
            title: "Blog_Create",
            admin: req.user?.role === "admin",
            user: req.user?.role === "user",
            success: req.flash('success'),
            error: req.flash('error'),
        })
    }
    // edit blog
    async editBlog(req, res) {
        try {
            const id = req.params.id;
            const blog = await BlogModel.findById(id);

            if (!blog) {
                return res.status(404).render('error', {
                    title: "Blog Not Found",
                    message: "The blog you're trying to edit doesn't exist."
                });
            }

            return res.render('editBlog', {
                title: "Edit Blog",
                blog: blog,
                admin: req.user?.role === "admin",
                user: req.user?.role === "user"
            });
        } catch (error) {
            console.error("Error in editBlog:", error);
            return res.status(500).render('error', {
                title: "Server Error",
                message: "Something went wrong. Please try again later."
            });
        }
    }
    // adminDashboard
    async adminDashboard(req, res) {
        try {
            const blog = await BlogModel.aggregate([
                {
                    $lookup: {
                        from: 'users',
                        localField: 'userId',
                        foreignField: '_id',
                        as: 'userDetails'
                    }
                },
                { $unwind: '$userDetails' },
                {
                    $project: {
                        userId: 1,
                        user_name: '$userDetails.name',
                        image: 1,
                        blogName: 1,
                        title: 1,
                        description: 1
                    }
                }
            ])
            return res.render('adminDahboard', {
                title: 'Dashboard',
                blog: blog,
                blogCount: blog.length,
                success: req.flash('success'),
                error: req.flash('error'),
            })
        } catch (error) {
            return res.status(StatusCode.BAD_REQUEST).json({ message: "Errors occours!" })
        }

    }
}
module.exports = new EjsController();