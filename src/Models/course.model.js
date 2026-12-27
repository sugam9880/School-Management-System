import mongoose, { Schema } from "mongoose";

const courseSchema = new Schema(
  {
    name: { type: String, required: true, unique: true }, // e.g. "BCA"
    courseId: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export const Course = mongoose.model("Course", courseSchema);
