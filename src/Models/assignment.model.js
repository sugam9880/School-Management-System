import mongoose, { Schema } from "mongoose";

const assignmentSchema = new Schema(
  {
    teachingAssignment: {
      type: Schema.Types.ObjectId,
      ref: "TeachingAssignment",
      required: true,
    },
    title: { type: String, required: true },
    description: String,
    fileUrl: String,
    dueDate: { type: Date, required: true },
    fullMarks: { type: Number, min: 0 },
  },
  { timestamps: true },
);

export const Assignment = mongoose.model("Assignment", assignmentSchema);
