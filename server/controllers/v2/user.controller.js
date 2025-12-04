const User = require('../../models/user');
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
    if (!isValid) return res.status(401).json({ message: 'Old password incorrect' });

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
    if (!isValid) return res.status(401).json({ message: 'Invalid password' });

    // Generate JWT token
    const token = generateToken(user);

    res.json({ message: 'Authentication successful', userId: user._id, token, isAdmin: !!user.isAdmin });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get single user by ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('username', 'display_name')
    if (!user) return res.status(404).json({ message: 'User not found' });

    return res.json(user);

  } catch (err) {
    res.status(400).json({ message: error.message });
  }
};