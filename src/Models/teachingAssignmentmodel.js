import mongoose, { Schema } from "mongoose";

// which teacher teaches which subject to which section
const teachingAssignmentSchema = new Schema(
  {
    teacher: { type: Schema.Types.ObjectId, ref: "Teacher", required: true },
    subject: { type: Schema.Types.ObjectId, ref: "Subject", required: true },
    section: { type: Schema.Types.ObjectId, ref: "Section", required: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    academicYear: {
      type: Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: true,
    },
  },
  { timestamps: true }
);

teachingAssignmentSchema.index(
  { subject: 1, section: 1, academicYear: 1 },
  { unique: true }
);

export const TeachingAssignment = mongoose.model(
  "TeachingAssignment",
  teachingAssignmentSchema
);
