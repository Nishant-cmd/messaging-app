import * as userService from "../services/userService.js";

const listUser = async (req, res, next) => {
  try {
    const allUsers = await userService.getUsers(req.user.id);
    return res.status(200).json({ allUsers });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await userService.getUserProfile(req.user.id);
    return res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

const searchUsers = async (req, res, next) => {
  try {
    const query = req.query.q ?? req.query.username ?? req.query.query ?? "";
    const users = await userService.searchUsersByQuery(query, req.user.id);
    return res.status(200).json({ users });
  } catch (err) {
    next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserProfile(req.params.userId);
    return res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

const updateUsername = async (req, res, next) => {
  try {
    const user = await userService.updateUsername(
      req.user.id,
      req.body.username,
    );
    return res.status(200).json({
      sucess: true,
      message: "Username updated successfully",
      user,
    });
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await userService.updateProfile(req.user.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
      user,
    });
  } catch (err) {
    next(err);
  }
};

const updatePassword = async (req, res, next) => {
  try {
    await userService.updatePassword(
      req.user.id,
      req.body.currentPassword,
      req.body.newPassword,
    );
    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (err) {
    next(err);
  }
};

const deleteAccount = async (req, res, next) => {
  try {
    await userService.deleteAccount(req.user.id);
    return res.status(200).json({
      success: true,
      message: "Account deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};

export {
  listUser,
  getMe,
  searchUsers,
  getUserById,
  updateUsername,
  updateProfile,
  updatePassword,
  deleteAccount,
};
