import mongoose, { Schema } from "mongoose";

const classSchema = new Schema(
  {
    name: { type: String, required: true, unique: true }, // e.g. "Grade 10"
  },
  { timestamps: true },
);

export const Class = mongoose.model("Class", classSchema);
