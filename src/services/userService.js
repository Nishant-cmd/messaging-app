import { getAllUsers } from "../models/userModel.js";

async function getUsers() {
  try {
    const users = await getAllUsers();
    return users;
  } catch (err) {
    return err;
  }
}

export { getUsers };
