const BlogModel = require("../model/blogModel")
const StatusCode = require("../helper/statusCode")
const fs = require('fs');

class BlogController {
    // create blog
    async createBlog(req, res) {
        try {
            const { blogName, title, description } = req.body;
            const userId = req.user.id;
            // console.log(userId);
            if (!blogName || !title || !description) {
                req.flash("error", "All fields are required!");
                return res.status(StatusCode.BAD_REQUEST).json({ message: "All fields are required!" })
            }
            const image = req.file ? req.file.path : null;
            if (!image) {
                req.flash("error", "Image is required !");
                return res.status(StatusCode.BAD_REQUEST).json({ message: "Image is required !" })
            }
            const newBlog = new BlogModel({ blogName, title, description, image, userId });
            const blog = await newBlog.save();
            req.flash("success", "Blog is created successfully");
            if (req.user.role === 'user') {
                return res.redirect('/dashboard')
            } else {
                return res.redirect('/admin/dashboard')
            }

            // return res.status(StatusCode.CREATED).json({
            //     message: "Blog is created successfully", Blog: blog

            // });
        } catch (error) {
            return res.status(StatusCode.BAD_REQUEST).json({ message: "Error occours!" })
        }
    }
    // update blog
    async updateBlog(req, res) {
        try {
            const id = req.params.id;
            const { blogName, title, description } = req.body;
            const userId = req.user.id;
            const image = req.file ? req.file.path : null;
            const getImage = await BlogModel.findById(id);
            if (!getImage) {
                req.flash("error", "Image ID not found !");
                return res.status(StatusCode.BAD_REQUEST).json({ message: "Image ID not found !" });
            }
            const oldImage = getImage.image;
            if (oldImage && fs.existsSync(oldImage)) {
                fs.unlinkSync(oldImage);
            }
            const Data = await BlogModel.findByIdAndUpdate(id, { blogName, image, title, description, userId });
            if (!Data) {
                req.flash("error", "Data not found!");
                return res.status(StatusCode.NOT_FOUND).json({ message: "Data not found!" });
            }

            req.flash("success", "Blog is updated successfully!");
            if (req.user.role === 'user') {
                return res.redirect('/dashboard')
            } else {
                return res.redirect('/admin/dashboard')
            }
            // return res.status(StatusCode.OK).json({ message: "Blog is updated successfully!", Blog: Data });
        } catch (error) {
            return res.status(StatusCode.BAD_REQUEST).json({ message: "Error occours!" })
        }
    }
    // list of blog
    async blogList(req, res) {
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
            res.render('homePage', {
                title: "Home page",
                data: blog
            })
            return res.status(StatusCode.OK).json({ message: "All blogs are listed here!", Blog: blog })
        } catch (error) {
            console.error(error)
            return res.status(StatusCode.BAD_REQUEST).json({ message: "Error occurs!", error: error.message })
        }
    }
    // single blog
    async singleBlog(req, res) {
        try {
            const { id } = req.params;

            const blog = await BlogModel.findById(id);
            //   console.log(blog);
            if (!blog) {
                return res.status(StatusCode.NOT_FOUND).json({
                    message: "Blog not found!"
                });
            }

            return res.render('singleBlog', {
                title: "single_blog",
                message: "Blog retrieved successfully!",
                blog: blog
            })
            

            // return res.status(StatusCode.OK).json({
            //     message: "Blog retrieved successfully!",
            //     blog: blog
            // });

        } catch (error) {
            console.error("Single blog error:", error);
            return res.status(StatusCode.INTERNAL_SERVER_ERROR).json({
                message: "Error occurred while fetching blog!"
            });
        }
    }
    // delete blog
    async deleteBlog(req, res) {
        try {
            const id = req.params.id;
            const blog = await BlogModel.findById(id);

            if (!blog) {
                return res.status(StatusCode.NOT_FOUND).json({
                    success: false,
                    message: "Blog not found!"
                });
            }

            if (blog.image) {
                try {
                    fs.unlinkSync(blog.image);
                } catch (fileError) {
                    console.error("Error deleting image:", fileError);
                }
            }

            await BlogModel.findByIdAndDelete(id);
            req.flash('success', 'Blog deleted successfully.');
            if (req.user.role === 'user') {
                return res.redirect('/dashboard')
            } else {
                return res.redirect('/admin/dashboard')
            }

        } catch (error) {
            console.error("Delete blog error:", error);
            return res.status(StatusCode.BAD_REQUEST).json({
                success: false,
                message: error.message,
            });
        }
    }
}
module.exports = new BlogController();