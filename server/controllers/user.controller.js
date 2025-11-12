const User = require('../models/users');
const { hashPassword, verifyPassword } = require('../authentication/authentication-helper');

exports.createUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const hashed = await hashPassword(password);
    const user = await User.create({ username, email, password: hashed });
    res.status(201).json({ id: user._id, username: user.username, email: user.email });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.updateName = async (req, res) => {
  try {
    const { userId } = req.params;
    const { username } = req.body;
    const user = await User.findByIdAndUpdate(userId, { username }, { new: true });
    res.json({ id: user._id, username: user.username });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { userId } = req.params;
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const isValid = await verifyPassword(oldPassword, user.password);
    if (!isValid) return res.status(401).json({ error: 'Old password incorrect' });

    user.password = await hashPassword(newPassword);
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.authenticateUser = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const isValid = await verifyPassword(password, user.password);
    if (!isValid) return res.status(401).json({ error: 'Invalid password' });

    res.json({ message: 'Authentication successful', userId: user._id });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
