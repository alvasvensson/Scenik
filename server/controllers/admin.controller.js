const Post = require('../models/post');
const Comment = require('../models/comment');
const User = require('../models/user');
const { hashPassword } = require('../authentication/authentication-helper');



exports.deletePostByAdmin = async (req, res) => {
  try {
    const postId = req.params.postId;
    const post = await Post.findByIdAndDelete(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    // remove any comments that reference this post
    await Comment.deleteMany({ post: postId });

    res.json({ message: 'Post deleted successfully (admin)' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.deleteAllPostsByAdmin = async (req, res) => {
  try {
    await Post.deleteMany({});
    await Comment.deleteMany({}); // also remove comments
    res.json({ message: 'All posts (and comments) deleted successfully (admin)' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.deleteAllCommentsOnPost = async (req, res) => {
  try {
    const postId = req.params.postId;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    await Comment.deleteMany({ _id: { $in: post.comments } });
    post.comments = [];
    await post.save();

    res.json({ message: 'All comments removed from post (admin)' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteCommentByAdmin = async (req, res) => {
  try {
    const commentId = req.params.commentId;
    const comment = await Comment.findByIdAndDelete(commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    // Remove reference from post if any
    if (comment.post) {
      await Post.findByIdAndUpdate(comment.post, { $pull: { comments: commentId } });
    }

    res.json({ message: 'Comment deleted (admin)' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}; 



// Admin can update any user's display_name

exports.adminUpdateUserName = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { display_name } = req.body;
    const user = await User.findByIdAndUpdate(userId, { display_name }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ id: user._id, display_name: user.display_name });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Admin can change/reset a user's password (no oldPassword required)

exports.adminChangeUserPassword = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { newPassword } = req.body;
    if (!newPassword) return res.status(400).json({ message: 'newPassword required' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.password = await hashPassword(newPassword);
    await user.save();

    res.json({ message: 'User password updated (admin)' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


//Admin can promote/demote a user to/from admin

exports.setAdmin = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { makeAdmin } = req.body; // boolean
    const user = await User.findByIdAndUpdate(userId, { isAdmin: !!makeAdmin }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ id: user._id, isAdmin: user.isAdmin });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
