import mongoose, { Schema } from "mongoose";

const enrollmentSchema = new Schema(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    section: {
      type: Schema.Types.ObjectId,
      ref: "Section",
      required: true,
    },

    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    academicYear: {
      type: Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: true,
    },

    rollNo: {
      type: Number,
      required: true,
      min: 1,
    },

    admissionNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    admissionDate: {
      type: Date,
      default: Date.now,
    },

    admissionType: {
      type: String,
      enum: ["regular", "scholarship", "quota"],
      default: "regular",
    },

    scholarshipProof: {
      type: String,
      default: null,
    },

    status: {
      type: String,
      enum: ["active", "transferred", "dropped_out", "passed_out"],
      default: "active",
    },

    hostelRequired: {
      type: Boolean,
      default: false,
    },

    transportRequired: {
      type: Boolean,
      default: false,
    },

    extracurricularInterests: {
      type: [String],
      default: [],
    },

    guardianDeclaration: {
      type: String,
      default: null,
    },

    declarationAccepted: {
      type: Boolean,
      default: false,
    },

    isArchived: {
      type: Boolean,
      default: false,
    },

    archivedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// One enrollment per student per academic year
enrollmentSchema.index({ student: 1, academicYear: 1 }, { unique: true });

// Unique roll number within a section and academic year
enrollmentSchema.index(
  { section: 1, academicYear: 1, rollNo: 1 },
  { unique: true }
);

export const Enrollment = mongoose.model("Enrollment", enrollmentSchema);
