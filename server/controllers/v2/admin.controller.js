const Post = require('../../models/post');
const Comment = require('../../models/comment');
const User = require('../../models/user');
const Tag = require('../../models/tag');
const { hashPassword } = require('../../authentication/authentication-helper');
const { buildTagHateoas } = require('../../utils/hateoas');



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

    await Comment.deleteMany({ post: postId });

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

    res.json({ message: 'Comment deleted (admin)' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.adminCreateTag = async (req, res) => {
  try {
    var { name, description } = req.body;
    if (!name || !description) {
      return res.status(400).json({ message: 'Name and description are required' });
    }
    name = name.trim().toLowerCase();
    const existingTag = await Tag.findOne({ name });
    if (existingTag) {
      return res.status(400).json({ message: 'Tag with this name already exists' });
    }
    const tag = new Tag({ name, description });
    await tag.save();
    res.status(201).json({ message: "Tag created", ...buildTagHateoas(tag) });
  } catch (err) {
    res.status(500).json({ message: err.message, _links: { collection: { href: "/api/tags" } } });
  }
};

exports.adminDeleteTag = async (req, res) => {
  try {
    const tagId = req.params.tagId;
    const tag = await Tag.findById(tagId);
    if (!tag) return res.status(404).json({ message: 'Tag not found', _links: { collection: { href: "/api/tags" } } });
    await Tag.findByIdAndDelete(req.params.tagId);
    await Post.updateMany(
      { tags: tagId },
      { $pull: { tags: tagId } }
    );
    res.json({
      message: 'Tag deleted (admin)',
      _links: {
        collection: { href: "/api/tags" },
        create: { href: "/api/tags", method: "POST" }
      }
    });
  } catch (err) {
    res.status(400).json({
      message: "Invalid tag ID",
      _links: { collection: { href: "/api/tags" } }
    });
    res.status(500).json({ message: err.message });
  }
};

// Admin can update any user's display_name

exports.adminUpdateUserName = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { display_name } = req.body;
    if (!display_name) return res.status(400).json({ message: 'New display name required' });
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
    if (makeAdmin === undefined) {
      return res.status(400).json({ message: "makeAdmin (boolean) is required" });
    }
    const user = await User.findByIdAndUpdate(userId, { isAdmin: !!makeAdmin }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ id: user._id, isAdmin: user.isAdmin });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
