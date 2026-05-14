const authRepository = require('./auth.repository');
const { AppError } = require('../../middleware/error.middleware');
const {
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
  setTokenCookie,
  clearTokenCookies
} = require('../../utils/jwt');

class AuthService {
  async register(userData) {
    const existingUser = await authRepository.findUserByEmailWithoutPassword(userData.email);
    if (existingUser) {
      throw new AppError('User already exists with this email', 409);
    }

    const user = await authRepository.createUser(userData);
    await authRepository.updateLastLogin(user._id);

    const accessToken = generateToken({ userId: user._id, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user._id });

    await authRepository.addRefreshToken(user._id, refreshToken);

    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;

    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken
    };
  }

  async login(email, password) {
    const user = await authRepository.findUserByEmail(email);
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated', 403);
    }

    await authRepository.updateLastLogin(user._id);

    const accessToken = generateToken({ userId: user._id, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user._id });

    await authRepository.addRefreshToken(user._id, refreshToken);

    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;

    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken
    };
  }

  async refreshToken(token) {
    const decoded = verifyRefreshToken(token);
    const user = await authRepository.findRefreshToken(decoded.userId, token);
    
    if (!user) {
      throw new AppError('Invalid refresh token', 401);
    }

    await authRepository.removeRefreshToken(decoded.userId, token);

    const accessToken = generateToken({ userId: user._id, email: user.email });
    const newRefreshToken = generateRefreshToken({ userId: user._id });

    await authRepository.addRefreshToken(user._id, newRefreshToken);

    return {
      accessToken,
      refreshToken: newRefreshToken
    };
  }

  async logout(userId, token) {
    if (token) {
      await authRepository.removeRefreshToken(userId, token);
    }
    return { message: 'Logged out successfully' };
  }

  async logoutAll(userId) {
    await authRepository.clearRefreshTokens(userId);
    return { message: 'Logged out from all devices successfully' };
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await authRepository.findUserByEmail(
      (await authRepository.findUserById(userId)).email
    );

    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      throw new AppError('Current password is incorrect', 401);
    }

    user.password = newPassword;
    await user.save();

    await authRepository.clearRefreshTokens(userId);

    return { message: 'Password changed successfully' };
  }

  async getCurrentUser(userId) {
    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  }
}

module.exports = new AuthService();
