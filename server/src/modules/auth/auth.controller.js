const authService = require('./auth.service');
const { successResponse } = require('../../utils/response');
const { setTokenCookie, clearTokenCookies } = require('../../utils/jwt');

class AuthController {
  async register(req, res, next) {
    try {
      const result = await authService.register(req.body);
      
      setTokenCookie(res, result.accessToken, 'access');
      setTokenCookie(res, result.refreshToken, 'refresh');

      return successResponse(res, result.user, 'Registration successful', 201);
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      
      setTokenCookie(res, result.accessToken, 'access');
      setTokenCookie(res, result.refreshToken, 'refresh');

      return successResponse(res, result.user, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req, res, next) {
    try {
      const refreshToken = req.body.refreshToken || req.cookies?.refreshToken;
      const result = await authService.refreshToken(refreshToken);
      
      setTokenCookie(res, result.accessToken, 'access');
      setTokenCookie(res, result.refreshToken, 'refresh');

      return successResponse(res, { accessToken: result.accessToken }, 'Token refreshed');
    } catch (error) {
      next(error);
    }
  }

  async logout(req, res, next) {
    try {
      const refreshToken = req.body.refreshToken || req.cookies?.refreshToken;
      await authService.logout(req.user?._id, refreshToken);
      
      clearTokenCookies(res);

      return successResponse(res, null, 'Logged out successfully');
    } catch (error) {
      next(error);
    }
  }

  async logoutAll(req, res, next) {
    try {
      await authService.logoutAll(req.user._id);
      
      clearTokenCookies(res);

      return successResponse(res, null, 'Logged out from all devices');
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      await authService.changePassword(req.user._id, currentPassword, newPassword);
      
      clearTokenCookies(res);

      return successResponse(res, null, 'Password changed successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCurrentUser(req, res, next) {
    try {
      const user = await authService.getCurrentUser(req.user._id);
      return successResponse(res, user, 'User retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
