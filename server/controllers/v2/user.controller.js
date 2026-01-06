const User = require('../../models/user');
const Post = require('../../models/post');
const Comment = require('../../models/comment');
const { hashPassword, verifyPassword, generateToken } = require('../../authentication/authentication-helper');

exports.createUser = async (req, res) => {
  try {
    const { username, display_name, password } = req.body;
    if (!username || !display_name || !password) {
      return res.status(400).json({ message: 'Username, display name, and password are required' });
    }
    const hashed = await hashPassword(password);
    const user = await User.create({ username, display_name, password: hashed });
    res.status(201).json({
      id: user._id,
      username: user.username,
      display_name: user.display_name
    });
  } catch (error) {
    // Handle duplicate username errors
    if (error.code === 11000 && error.keyPattern && error.keyPattern.username) {
      return res.status(400).json({ message: 'Username already exists' });
    }
    res.status(400).json({ message: error.message });
  }
};


exports.updateName = async (req, res) => {
  try {
    const { userId } = req.params;
    const { display_name } = req.body;

    if (!display_name) {
      return res.status(400).json({ message: 'New display name is required' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { display_name },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      id: updatedUser._id,
      display_name: updatedUser.display_name
    });

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};



exports.changePassword = async (req, res) => {
  try {
    const { userId } = req.params;
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Old password and new password are required' });
    }
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isValid = await verifyPassword(oldPassword, user.password);
    if (!isValid) return res.status(400).json({ message: 'Old password incorrect' });

    user.password = await hashPassword(newPassword);
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.authenticateUser = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isValid = await verifyPassword(password, user.password);
    if (!isValid) return res.status(400).json({ message: 'Invalid password' });

    // Generate JWT token
    const token = generateToken(user);

    // Store as http only cookie
  res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // Use secure in production (HTTPS)
      sameSite: 'Lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // Return non-sensitive, necessary data to the client for immediate UI setup
    res.json({ 
        message: 'Authentication successful', 
        userId: user._id, 
        isAdmin: !!user.isAdmin 
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get single user by ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
        .select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' });

    return res.json(user);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getUserByUsername = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
        .select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    return res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.logOutUser = (req, res) => {
    // Clear the HttpOnly cookie
    res.clearCookie('token');
    res.status(200).json({ message: 'Logged out successfully' });
};

// delete account 
exports.deleteUser = async (req, res) => {
  try {
    // If deleteId is provided it will use that (if an admin tries to delete another user)
    // otherwise this will use the userId of the user that made the request.
    const userToDeleteId = req.params.userId || req.user.id;

    console.log("params: ", req.params.userId);
    console.log("token: ", req.user.id);

    const user = await User.findById(userToDeleteId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (userToDeleteId !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ message: "Not allowed to delete this account" });
    }

    // Cascading the deletion of user
    const postsToDelete = await Post.find({ made_by: userToDeleteId }).select('_id');
    const postIds = postsToDelete.map(post => post._id);
    await Comment.deleteMany({ post: { $in: postIds } });
    await Post.deleteMany({ made_by: userToDeleteId });
    await Comment.deleteMany({ user: userToDeleteId });
    const testDeleteResult = await User.findByIdAndDelete(userToDeleteId);
    console.log("Delete Test Result:", testDeleteResult);

    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};