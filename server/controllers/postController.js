const { run } = require('newman');
const Post = require('../models/post');
const Comment = require('../models/comment');

//Create a new post
exports.createPost = async (req, res) => {
    try {
        const { title, description, location, images, made_by } = req.body;
        const post = new Post({ title, description, location, images, made_by });
        await post.save();
        res.status(201).json(post);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//get all posts
exports.getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .populate('made_by', 'username')

        const comments = await Comment.find()
            .populate('user', 'username');
        const postsWithComments = posts.map(post => ({
            ...post.toObject(),
            comments: comments.filter(c => c.post.equals(post._id))
        }));
        res.json(postsWithComments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//get single post by post id
exports.getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('made_by', 'username')
        if (!post) return res.status(404).json({ message: 'Post not found' });

        const comments = await Comment.find({ post: post._id })
            .populate('user', 'username');

        res.json({
            ...post.toObject(),
            comments
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//update post
exports.updatePost = async (req, res) => {
    try {
        const allowedUpdates = ['title', 'description', 'location', 'images'];
        const filteredUpdates = {};
        for (let key of allowedUpdates) {
            if (req.body[key] !== undefined) {
                filteredUpdates[key] = req.body[key];
            }
        }
        const post = await Post.findByIdAndUpdate(
            req.params.id,
            filteredUpdates,
            { new: true, runValidators: true }
        );
        if (!post) return res.status(404).json({ message: 'Post not found' });
        res.json(post);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//delete post
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findByIdAndDelete(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        await Comment.deleteMany({ post: post._id });
        res.json({ message: 'Post deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//like post
exports.likePost = async (req, res) => {
    const id = req.params.id;
    const userId = req.body.userId;  // the user liking the post

    try {
        const post = await Post.findById(id);
        if (!post) return res.status(404).json({ message: "Post not found" });
        // prevent duplicate likes
        if (post.liked_by.includes(userId)) {
            return res.status(400).json({ message: "User already liked this post" });
        }
        post.liked_by.push(userId);
        await post.save();
        res.json({
            message: "Post liked",
            likes: post.liked_by.length
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//add comment to post
exports.addComment = async (req, res) => {
    try {
        const { text, user } = req.body;
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        const comment = new Comment({ text, user, post: post._id });
        await comment.save();

        res.status(201).json(comment);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//get comments on a post
exports.getComments = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        const comments = await Comment.find({ post: post._id }).populate('user', 'username');
        res.json(comments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//get specific comment on a post
exports.getCommentById = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId);
        if (!comment) return res.status(404).json({ message: "Comment not found" });

        res.json(comment);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//update comment
exports.updateComment = async (req, res) => {
    try {
        allowedUpdates = ['text'];
        filteredUpdates = {};
        for (let key of allowedUpdates) {
            if (req.body[key] !== undefined) {
                filteredUpdates[key] = req.body[key];
            }
        }    
        const comment = await Comment.findByIdAndUpdate(
            req.params.commentId,
            filteredUpdates,
            { new: true, runValidators: true }
        );

        if (!comment) return res.status(404).json({ message: "Comment not found" });

        res.json(comment);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//delete specific comment
exports.deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findByIdAndDelete(req.params.commentId);
        if (!comment) return res.status(404).json({ message: "Comment not found" });

        res.json({ message: "Comment deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//delete all comments on a post
exports.deleteAllComments = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: "Post not found" });

        const results = await Comment.deleteMany({ post: post._id });

        res.json({ message: "All comments removed from post", deletedCount: results.deletedCount });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//add image to post
exports.addImage = async (req, res) => {
    try {
        const { url } = req.body;
        const post = await Post.findById(req.params.post_id);

        if (!post) return res.status(404).json({ message: "Post not found" });

        post.images.push(url);
        await post.save();

        res.status(201).json({ message: "Image added", images: post.images });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}