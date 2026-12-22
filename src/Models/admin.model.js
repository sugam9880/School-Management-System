import { Schema } from "mongoose";
import { User } from "./user.model.js";

export const Admin = User.discriminator("Admin", new Schema({}), "admin");
