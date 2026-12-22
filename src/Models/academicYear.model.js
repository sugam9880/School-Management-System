import mongoose, { Schema } from "mongoose";

const academicYearSchema = new Schema(
  {
    name: { type: String, required: true, unique: true }, // e.g. "2083"
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isCurrent: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const AcademicYear = mongoose.model("AcademicYear", academicYearSchema);
