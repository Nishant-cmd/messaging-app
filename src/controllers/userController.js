import { getUsers } from "../services/userService.js";

const listUser = async (req, res, next) => {
  try {
    const allUsers = await getUsers();
    return res.status(200).json({ allUsers });
  } catch (err) {
    next(err);
  }
};


export { listUser };
