const { run } = require('newman');
const Post = require('../models/post');
const Comment = require('../models/comment');

//Create a new post
exports.createPost = async (req, res) => {
    try {
        const {title, description, location, images, made_by} = req.body;
        const post = new Post({title, description, location, images, made_by});
        await post.save();
        res.status(201).json(post);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//get all posts
exports.getAllPosts = async (req, res) => {
    try {

        //query to filter and sort, exclude extra fields in filtering 
        const queryObj = {...req.query};
        const excluded = ["sort","page"];
        excluded.forEach(field => delete queryObj[field]);

        let query = Post.find(queryObj)//filters by query 
            .populate('made_by', 'username')
            .populate('comments')
            .populate('images');

        //sorting
        if(req.query.sort){
            query = query.sort(req.query.sort);
        }

        const posts = await query;

        res.json(posts);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//get single post by post id
exports.getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('made_by', 'username')
            .populate('comments')
            .populate('images');
        if (!post) return res.status(404).json({ message: 'Post not found' });
        res.json(post);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//update post
exports.updatePost = async (req, res) => {
    try {
        const post = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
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
        res.json({ message: 'Post deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//delete all posts
exports.deleteAllPosts = async (req, res) => {
    try {
        await Post.deleteMany({});
        res.json({ message: 'All posts deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//like post
exports.likePost = async (req, res) => {
    const { id } = req.params.id;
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
        const postId = req.params.postId;
        const comment = new Comment({ text, user, post: postId});
        await comment.save();
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        post.comments.push(comment._id);
        await post.save();
        res.status(201).json(comment);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//get comments on a post
exports.getComments = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id).populate('comments');
        if (!post) return res.status(404).json({ message: 'Post not found' });
        res.json(post.comments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//get specific comment on a post
exports.getCommentById = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.comment_id);
        if (!comment) return res.status(404).json({ message: "Comment not found" });

        res.json(comment);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//update comment
exports.updateComment = async (req, res) => {
    try {
        const comment = await Comment.findByIdAndUpdate(
            req.params.comment_id,
            req.body,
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
        const comment = await Comment.findByIdAndDelete(req.params.comment_id);
        if (!comment) return res.status(404).json({ message: "Comment not found" });

        await Post.findByIdAndUpdate(req.params.post_id, {
            $pull: { comments: req.params.comment_id }
        });

        res.json({ message: "Comment deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

//delete all comments on a post
exports.deleteAllComments = async (req, res) => {
    try {
        const post = await Post.findById(req.params.post_id);
        if (!post) return res.status(404).json({ message: "Post not found" });

        await Comment.deleteMany({ _id: { $in: post.comments } });

        post.comments = [];
        await post.save();

        res.json({ message: "All comments removed from post" });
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