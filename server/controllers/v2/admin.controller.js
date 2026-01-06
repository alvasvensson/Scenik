const Post = require('../../models/post');
const Comment = require('../../models/comment');
const User = require('../../models/user');
const Tag = require('../../models/tag');
const { buildTagHateoas } = require('../../utils/hateoas');


exports.deleteAllPostsByAdmin = async (req, res) => {
  try {
    await Post.deleteMany({});
    await Comment.deleteMany({}); // also remove comments
    res.json({ message: 'All posts (and comments) deleted successfully (admin)' });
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
    if (err.name === 'CastError') {
      return res.status(400).json({
        message: "Invalid tag ID",
        _links: { collection: { href: "/api/tags" } }
      });
    }
    return res.status(500).json({ message: err.message });
  }
};

exports.deleteAllUsersByAdmin = async (req, res) => {
  try {
    await User.deleteMany({ role: { $ne: 'admin' } });
    await Post.deleteMany({});
    await Comment.deleteMany({});
    res.json({ message: 'All users (and posts) deleted successfully (admin)' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
