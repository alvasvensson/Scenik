const Post = require('../../models/post');
const Comment = require('../../models/comment');
const { uploadToS3 } = require('../../utils/3sUpload');
const mongoose = require('mongoose');

// Create a new post
exports.createPost = async (req, res) => {
    try {
        const { title, description, tags} = req.body;
        let location = req.body.location;
        console.log("Backend Location: ", location)

        if (!title) {
            return res.status(400).json({ message: "Title is required" });
        }
        if (!description) {
            return res.status(400).json({ message: "Description is required" });
        }
        if (Array.isArray(location)) {
            location = location[0];
        }
        // parse location into correct json format
        if (typeof location === 'string') {
            try {
                location = JSON.parse(location);
            } catch {
                console.error('JSON parse failed:', err);
                return res.status(400).json({ message: "Invalid location JSON" });
            }
        }
        if (!location) {
            return res.status(400).json({ message: "Location is required" });
        }
        if (!location.type || !["Point", "LineString"].includes(location.type)) {
            return res.status(400).json({ message: "Invalid location type" });
        }

        if (
            !location.coordinates || !Array.isArray(location.coordinates)
        ) {
            return res.status(400).json({ message: "Invalid location format" });
        }
        //Upload images to S3 and get URLs
        let imageUrls = [];
        if (req.files && req.files.length > 0) {
            imageUrls = await Promise.all(req.files.map(file => uploadToS3(file)));
        }

        if (location.type === "Point") {
            if (location.coordinates.length !== 2 || !location.coordinates.every(c => typeof c === "number")) {
                return res.status(400).json({ message: "Invalid location format" });
            }
        } else if (location.type === "LineString") {
            if (location.coordinates.length < 2 || !location.coordinates.every(
                point => Array.isArray(point) && point.length === 2 && point.every(c => typeof c === "number")
            )) {
                return res.status(400).json({ message: "Invalid route format" });
            }
        }

        console.log("Profile: ", location.profile)


        const post = new Post({ title, description, location, tags, images: imageUrls, made_by: req.user.id });
        await post.save();
        res.status(201).json(post);
    } catch (err) {
        return handleControllerError(err, res);
    }
};

// Get all posts
exports.getAllPosts = async (req, res) => {
    try {

        //query to filter and sort, exclude extra fields in filtering 
        const queryObj = { ...req.query };
        const excluded = ["sort", "page", "limit"];
        excluded.forEach(field => delete queryObj[field]);

        let query = Post.find(queryObj)//filters by query 
            .populate('made_by', 'username');

        //sorting
        if (req.query.sort) {
            query = query.sort(req.query.sort);
        } else { //default sort is by newest post
            query = query.sort('-createdAt');
        }

        //pagination
        const page = req.query.page * 1 || 1;
        const limit = req.query.limit * 1 || 10;
        //calculate which posts to show (skip) on the page
        const skip = (page - 1) * limit;
        query = query.skip(skip).limit(limit);

        //shows error if no more posts to show on page
        if (req.query.page) {
            const postCount = await Post.countDocuments();
            if (skip >= postCount && postCount !== 0) {
                return res.status(404).json({ message: "Page not found" });
            }
        }

        const posts = await query;

        const comments = await Comment.find()
            .populate('user', 'username');

        const geojson = makeGeojson(req.user.id, posts, comments);

        return res.json(geojson);


    } catch (err) {
        return handleControllerError(err, res);
    }
};


exports.getNearbyPosts = async (req, res) => {
    try {
        const { lat, lon, maxDistance = 20000 } = req.query; // meters

        if (!lat || !lon) {
            return res.status(400).json({ message: "lat and lon are required" });
        }

        const posts = await Post.find({
            location: {
                $near: {
                    $geometry: {
                        type: "Point",
                        coordinates: [parseFloat(lon), parseFloat(lat)]
                    },
                    $maxDistance: parseInt(maxDistance)
                }
            }
        })
            .populate('made_by', 'username')
            .populate('images');

        const comments = await Comment.find()
            .populate('user', 'username');

        res.json(makeGeojson(req.user.id, posts, comments));
    } catch (err) {
        return handleControllerError(err, res);
    }
};


// Get single post by ID
exports.getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('made_by', 'username')
        if (!post) return res.status(404).json({ message: 'Post not found' });

        const comments = await Comment.find({ post: post._id })
            .populate('user', 'username');

        const feature = {
            type: "Feature",
            geometry: {
                type: post.location.type,
                coordinates: post.location.coordinates
            },
            properties: {
                id: post._id,
                title: post.title,
                description: post.description,
                made_by: post.made_by,
                images: post.images,
                likes: post.likes,
                isLiked: post.liked_by.includes(req.user.id) ? true : false,
                tags: post.tags,
                createdAt: post.createdAt,
                updatedAt: post.updatedAt,
                comments
            }
        };

        return res.json(feature);

    } catch (err) {
        return handleControllerError(err, res);
    }
};

// Update post
exports.updatePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        if (post.made_by.toString() !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ message: "Not allowed to edit this post" });
        }

        const allowedUpdates = ['title', 'description', 'location', 'tags', 'images'];
        const filteredUpdates = {};
        let hasUpdates = false;
        for (let key of allowedUpdates) {
            if (req.body[key] !== undefined) {
                filteredUpdates[key] = req.body[key];
                hasUpdates = true;
            }
        }
        //parse location and tags if they are strings
        if (typeof filteredUpdates.location === 'string') {
            filteredUpdates.location = JSON.parse(filteredUpdates.location);
        }
        if (typeof filteredUpdates.tags === 'string') {
            filteredUpdates.tags = JSON.parse(filteredUpdates.tags);
        }

        let finalImages = post.images || [];
        // Keep existing images (after removals)
        if (req.body.existingImages) {
            try {
                finalImages = JSON.parse(req.body.existingImages);
            } catch {
                return res.status(400).json({ message: 'Invalid existing Images JSON' });
            }
        }

        // Upload new images
        if (req.files && req.files.length > 0) {
            const uploaded = await Promise.all(
                req.files.map(file => uploadToS3(file))
            );
            finalImages = [...finalImages, ...uploaded];
        }

        // If images changed, include them
        if (
            req.body.existingImages !== undefined ||
            (req.files && req.files.length > 0)
        ) {
            filteredUpdates.images = finalImages;
            hasUpdates = true;
        }

        if (!hasUpdates) {
            return res.status(400).json({ message: "No valid fields to update" });
        }

        const updated = await Post.findByIdAndUpdate(
            req.params.id,
            filteredUpdates,
            { new: true, runValidators: true }
        );
        res.json(updated);
    } catch (err) {
        return handleControllerError(err, res);
    }
};

// Delete post
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        if (post.made_by.toString() !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ message: "Not allowed to delete this post" });
        }

        await Post.findByIdAndDelete(req.params.id);
        await Comment.deleteMany({ post: post._id });
        res.json({ message: 'Post deleted successfully' });
    } catch (err) {
        return handleControllerError(err, res);
    }
}

// Like post
exports.likePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: "Post not found" });
        if (post.liked_by.includes(req.user.id)) {
            likeIndex = post.liked_by.indexOf(req.user.id);
            post.liked_by.splice(likeIndex, 1);
            post.likes = post.liked_by.length;
            await post.save();

            res.json({
                message: "Post unliked",
                likes: post.likes
            });
        }
        else {
            post.liked_by.push(req.user.id);
            post.likes = post.liked_by.length;
            await post.save();

            res.json({
                message: "Post liked",
                likes: post.likes
            });
        }
    } catch (err) {
        return handleControllerError(err, res);
    }
};

// Add comment
exports.addComment = async (req, res) => {
    try {
        const text = req.body.text;
        if (!text) {
            return res.status(400).json({ message: "Comment text is required" });
        }
        const post = await Post.findById(req.params.id);

        if (!post) return res.status(404).json({ message: 'Post not found' });
        const comment = new Comment({ text, user: req.user.id, post: post._id });
        await comment.save();

        await post.save();

        res.status(201).json(comment);
    } catch (err) {
        return handleControllerError(err, res);
    }
};

// Get comments from a post
exports.getComments = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        const comments = await Comment.find({ post: post._id })
            .populate('user', 'username');

        res.json(comments);
    } catch (err) {
        return handleControllerError(err, res);
    }
};

// Get specific comment
exports.getCommentById = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId);
        if (!comment) return res.status(404).json({ message: "Comment not found" });

        res.json(comment);
    } catch (err) {
        return handleControllerError(err, res);
    }
};

// Update comment
exports.updateComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId);
        if (!comment) return res.status(404).json({ message: "Comment not found" });

        if (comment.user.toString() !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ message: "Not allowed to edit this comment" });
        }

        if (!req.body.text) {
            return res.status(400).json({ message: "Comment text is required" });
        }
        comment.text = req.body.text;
        await comment.save();

        res.json(comment);
    } catch (err) {
        return handleControllerError(err, res);
    }
};

// Delete comment
exports.deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId);
        if (!comment) return res.status(404).json({ message: "Comment not found" });

        if (comment.user.toString() !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ message: "Not allowed to delete this comment" });
        }

        await Comment.findByIdAndDelete(req.params.commentId);

        res.json({ message: "Comment deleted" });
    } catch (err) {
        return handleControllerError(err, res);
    }
}

// Add image to post
exports.addImage = async (req, res) => {
    try {
        const { url } = req.body;
        if (!url) {
            return res.status(400).json({ message: "Image URL is required" });
        }

        const post = await Post.findById(req.params.post_id);
        if (!post) return res.status(404).json({ message: "Post not found" });

        if (post.made_by.toString() !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({ message: "Not allowed to add an image to this post" });
        }

        post.images.push(url);
        await post.save();

        res.status(201).json({
            message: "Image added",
            images: post.images
        });
    } catch (err) {
        return handleControllerError(err, res);
    }
};

function isInvalidObjectId(error) {
    return error instanceof mongoose.Error.CastError;
}
function handleControllerError(err, res) {
    if (isInvalidObjectId(err)) {
        return res.status(400).json({ message: "Invalid ID format" });
    }

    if (err.name === "ValidationError") {
        return res.status(400).json({ message: err.message });
    }

    if (err.code === 11000) {
        return res.status(400).json({ message: "Duplicate value not allowed" });
    }

    // Default fallback
    return res.status(500).json({ message: "Server error", detail: err.message });
}


// Build a GeoJSON FeatureCollection
function makeGeojson(userId, posts, comments) {
    const geojson = {
        type: "FeatureCollection",
        features: posts.map(post => {
            const postComments = comments.filter(c => c.post.equals(post._id));

            return {
                type: "Feature",
                geometry: {
                    type: post.location.type,
                    coordinates: post.location.coordinates, // already [lon, lat]
                    profile: post.location.profile
                },
                properties: {
                    id: post._id,
                    title: post.title,
                    description: post.description,
                    made_by: post.made_by,
                    images: post.images,
                    likes: post.likes,
                    isLiked: post.liked_by.includes(userId) ? true : false,
                    tags: post.tags,
                    createdAt: post.createdAt,
                    updatedAt: post.updatedAt,
                    comments: postComments
                }
            };
        })
    };
    return geojson;
}