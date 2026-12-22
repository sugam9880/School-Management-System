import mongoose, { Schema } from "mongoose";

const examSchema = new Schema(
  {
    name: { type: String, required: true }, // e.g. "First Terminal"
    academicYear: {
      type: Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: true,
    },
    startDate: Date,
    endDate: Date,
  },
  { timestamps: true },
);

examSchema.index({ academicYear: 1, name: 1 }, { unique: true });

export const Exam = mongoose.model("Exam", examSchema);
