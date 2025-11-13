const { run } = require('newman');
const Post = require('../models/posts');

//Create a new post
exports.createPost = async (req, res) => {
    try {
        const {title, description, location, images, made_by, liked_by} = req.body;
        const post = new Post({title, description, location, images, made_by, liked_by});
        await post.save();
        res.status(201).json(post);
    } catch (err) {
        res.status(500).json({message: err.message});
    }
}

//get all posts
exports.getAllPosts = async (req, res) => {
    try{
        const posts = await Post.find()
            .populate('made_by', 'username')
            .populate('comments')
            .populate('images');
        res.json(posts);
    } catch (err) {
    res.status(500).json({message: err.message});
    }
}

//get single post by post id
exports.getPostById = async (req, res) => {
    try{
        const post = await Post.findById(req.params.id)
            .populate('made_by', 'username')
            .populate('comments')
            .populate('images');
        if (!post) return res.status(404).json({message: 'Post not found'});
        res.json(post);
    }catch (err) {
        res.status(500).json({message: err.message});
    }
}

//update post
exports.updatePost = async (req, res) => {
    try {
        const post = await Post.findByIdAndUpdate(req.params.id, req.body, {new: true, runValidators: true});
        if (!post) return res.status(404).json({message: 'Post not found'});
        res.json(post);
    } catch (err) {
        res.status(500).json({message: err.message});
    }   
}

//delete post
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findByIdAndDelete(req.params.id);  
        if (!post) return res.status(404).json({message: 'Post not found'});
        res.json({ message: 'Post deleted successfully'});
    } catch (err){
        res.status(500).json({ message: err.message});
    }
}