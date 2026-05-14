const mongoose = require("mongoose");
const { hashPassword, comparePassword } = require("../utils/encryption");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    firstName: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    avatar: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    preferences: {
      temperatureUnit: {
        type: String,
        enum: ["celsius", "fahrenheit"],
        default: "celsius",
      },
      theme: {
        type: String,
        enum: ["light", "dark", "system"],
        default: "system",
      },
      notifications: {
        email: { type: Boolean, default: true },
        push: { type: Boolean, default: true },
        weatherAlerts: { type: Boolean, default: true },
      },
    },
    savedLocations: [
      {
        name: { type: String, required: true },
        lat: { type: Number, required: true },
        lon: { type: Number, required: true },
        country: String,
        isFavorite: { type: Boolean, default: false },
        addedAt: { type: Date, default: Date.now },
      },
    ],
    searchHistory: [
      {
        query: { type: String, required: true },
        lat: Number,
        lon: Number,
        searchedAt: { type: Date, default: Date.now },
      },
    ],
    refreshTokens: [
      {
        token: { type: String, required: true },
        createdAt: { type: Date, default: Date.now, expires: "7d" },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: Date,
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await hashPassword(this.password);
  next();
});

userSchema.methods.comparePassword = async function (password) {
  return comparePassword(password, this.password);
};

userSchema.methods.addRefreshToken = function (token) {
  this.refreshTokens.push({ token });
  return this.save();
};

userSchema.methods.removeRefreshToken = function (token) {
  this.refreshTokens = this.refreshTokens.filter((rt) => rt.token !== token);
  return this.save();
};

userSchema.methods.clearRefreshTokens = function () {
  this.refreshTokens = [];
  return this.save();
};

userSchema.index({ email: 1 });
userSchema.index({ "savedLocations.lat": 1, "savedLocations.lon": 1 });

module.exports = mongoose.model("User", userSchema);
