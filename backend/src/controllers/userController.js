import {
  changeUserPassword,
  createUser,
  getUserByEmail,
  getUserById,
  updateUserProfile,
} from "../services/userService.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/AppError.js";
import bcrypt from "bcrypt";
import { signToken } from "../utils/jwt.js";

/**
 * JWT cookie options — driven entirely by environment variables so that
 * the same code works for local dev and cross-domain production deployments.
 *
 * COOKIE_SAME_SITE: "lax" (default, same-domain) | "none" (cross-domain, requires secure=true)
 * JWT_EXPIRES_IN_MS: cookie lifetime in milliseconds (default: 7 days)
 */
function getCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.COOKIE_SAME_SITE || "lax",
    maxAge: Number(process.env.JWT_EXPIRES_IN_MS) || 7 * 24 * 60 * 60 * 1000,
  };
}

export const register = catchAsync(async (req, res, next) => {
  // Check if user already exists
  const existingUser = await getUserByEmail(req.body.email);
  if (existingUser) {
    return next(new AppError("Email already in use", 400));
  }

  // Create user
  // hanlded bcrypt inside the userService
  const newUser = await createUser(req.body);

  // Generate token and set HttpOnly cookie
  const token = signToken(newUser.id, newUser.role);
  res.cookie("jwt", token, getCookieOptions());

  res.status(201).json({
    status: "success",
    data: newUser,
  });
});

export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // Find user
  const user = await getUserByEmail(email);

  if (!user) {
    return next(new AppError("Invalid email or password", 401));
  }

  // You will replace this with bcrypt.compare()
  const isPasswordCorrect = await bcrypt.compare(password, user.password_hash);
  // Prevent sending password hash back to the client
  if (!isPasswordCorrect) {
    return next(new AppError("Invalid email or password", 401));
  }

  const token = signToken(user.id, user.role);
  res.cookie("jwt", token, getCookieOptions());

  // Prevent sending password hash back to the client
  delete user.password_hash;

  res.status(200).json({
    status: "success",
    message: "Login successful. JWT implementation pending.",
    data: user,
  });
});

export const getProfile = catchAsync(async (req, res, next) => {
  const userId = req.user.id;

  const user = await getUserById(userId);
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: user,
  });
});

export const logout = (req, res) => {
  res.cookie("jwt", "", {
    httpOnly: true,
    expires: new Date(0),
  });

  res.status(200).json({
    status: "success",
  });
};

export const getMe = catchAsync(async (req, res, next) => {
  const user = await getUserById(req.user.id);
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.json({
    status: "success",
    data: user,
  });
});

export const updateProfile = catchAsync(async (req, res, next) => {
  const updatedProfile = await updateUserProfile(req.user.id, req.body);

  res.status(200).json({
    status: "success",
    data: updatedProfile,
  });
});

export const changePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  await changeUserPassword(
    req.user.id,
    currentPassword,
    newPassword,
  );

  res.status(200).json({
    status: "success",
    message: "Password changed successfully",
  });
});
