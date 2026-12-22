import mongoose, { Schema } from "mongoose";

const sectionSchema = new Schema(
  {
    name: { type: String, required: true }, // e.g. "A"
    class: { type: Schema.Types.ObjectId, ref: "Class", required: true },
    classTeacher: { type: Schema.Types.ObjectId, ref: "Teacher" },
  },
  { timestamps: true },
);

sectionSchema.index({ class: 1, name: 1 }, { unique: true });

export const Section = mongoose.model("Section", sectionSchema);
