const jwt = require("jsonwebtoken");
const env = require("../config/env");

const generateToken = (payload) => {
  return jwt.sign(payload, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
};

const generateRefreshToken = (payload) => {
  return jwt.sign(payload, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, env.jwt.secret);
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, env.jwt.refreshSecret);
};

const setTokenCookie = (res, token, type = "access") => {
  const cookieName = type === "access" ? "token" : "refreshToken";
  const maxAge =
    type === "access" ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;

  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: env.nodeEnv === "production" ? "strict" : "lax",
    maxAge,
    path: "/",
  });
};

const clearTokenCookies = (res) => {
  res.clearCookie("token", { path: "/" });
  res.clearCookie("refreshToken", { path: "/" });
};

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyToken,
  verifyRefreshToken,
  setTokenCookie,
  clearTokenCookies,
};
