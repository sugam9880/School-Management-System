import { Schema } from "mongoose";
import { User } from "./user.model.js";

const studentSchema = new Schema({
  admissionNo: { type: String, required: true, unique: true },
  admissionDate: { type: Date, default: Date.now },
  dob: { type: Date, required: true },
  parents: [{ type: Schema.Types.ObjectId, ref: "Parent" }],
});

export const Student = User.discriminator("Student", studentSchema, "student");
