import mongoose, { Schema } from "mongoose";

const subjectSchema = new Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true },
    creditHours: { type: String, required: true },
    class: { type: Schema.Types.ObjectId, ref: "Class", required: true },
  },
  { timestamps: true }
);

subjectSchema.index({ class: 1, code: 1 }, { unique: true });

export const Subject = mongoose.model("Subject", subjectSchema);
