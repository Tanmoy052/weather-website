const User = require('../../models/User');

class AuthRepository {
  async createUser(userData) {
    return User.create(userData);
  }

  async findUserByEmail(email) {
    return User.findOne({ email }).select('+password');
  }

  async findUserById(id) {
    return User.findById(id);
  }

  async findUserByEmailWithoutPassword(email) {
    return User.findOne({ email });
  }

  async updateLastLogin(userId) {
    return User.findByIdAndUpdate(
      userId,
      { lastLoginAt: new Date() },
      { new: true }
    );
  }

  async addRefreshToken(userId, token) {
    const user = await User.findById(userId);
    if (user) {
      await user.addRefreshToken(token);
    }
    return user;
  }

  async removeRefreshToken(userId, token) {
    const user = await User.findById(userId);
    if (user) {
      await user.removeRefreshToken(token);
    }
    return user;
  }

  async clearRefreshTokens(userId) {
    const user = await User.findById(userId);
    if (user) {
      await user.clearRefreshTokens();
    }
    return user;
  }

  async findRefreshToken(userId, token) {
    return User.findOne({
      _id: userId,
      'refreshTokens.token': token
    });
  }
}

module.exports = new AuthRepository();
