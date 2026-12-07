import * as authService from "../services/authService.js";

const register = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body);
    return res
      .status(201)
      .json({ success: true, message: "User registered successfully", user });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);
    return res.status(200).json({
      message: "Login successful",
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

export { register, login };
