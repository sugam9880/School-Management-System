import { Schema } from "mongoose";
import { User } from "./user.model.js";

// children are found with: Student.find({ parents: parentId })
const parentSchema = new Schema({
  occupation: String,
});

export const Parent = User.discriminator("Parent", parentSchema, "parent");
