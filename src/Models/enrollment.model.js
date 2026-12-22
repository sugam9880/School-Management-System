import mongoose, { Schema } from "mongoose";

const enrollmentSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    section: { type: Schema.Types.ObjectId, ref: "Section", required: true },
    academicYear: {
      type: Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: true,
    },
    rollNo: { type: Number, required: true },
  },
  { timestamps: true },
);

enrollmentSchema.index({ student: 1, academicYear: 1 }, { unique: true });
enrollmentSchema.index(
  { section: 1, academicYear: 1, rollNo: 1 },
  { unique: true },
);

export const Enrollment = mongoose.model("Enrollment", enrollmentSchema);
