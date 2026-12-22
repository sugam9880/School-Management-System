import { Schema } from "mongoose";
import { User } from "./user.model.js";

const teacherSchema = new Schema({
  employeeId: { type: String, required: true, unique: true },
  qualification: String,
  joiningDate: { type: Date, default: Date.now },
  salary: { type: Number, min: 0 },
});

export const Teacher = User.discriminator("Teacher", teacherSchema, "teacher");
