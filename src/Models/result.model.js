// import mongoose, { Schema } from "mongoose";

// const resultSchema = new Schema(
//   {
//     academicYear: {
//       type: Schema.Types.ObjectId,
//       ref: "AcademicYear",
//       required: true,
//     },
//     examType: {
//       type: String,
//       enum: ["internal", "weeklyexam", "final"],
//       required: true,
//     },
//     enrollment: {
//       type: Schema.Types.ObjectId,
//       ref: "Enrollment",
//       required: true,
//     },
//     subject: { type: Schema.Types.ObjectId, ref: "Subject", required: true },
//     fullMarks: { type: Number, required: true, min: 0 },
//     passMarks: { type: Number, required: true, min: 0 },
//     marksObtained: {
//       type: Number,
//       required: true,
//       min: 0,
//       validate: {
//         validator: function (value) {
//           return value <= this.fullMarks;
//         },
//         message: "marksObtained cannot be more than fullMarks",
//       },
//     },
//     isPublished: { type: Boolean, default: false },
//   },
//   { timestamps: true }
// );

// resultSchema.index(
//   { academicYear: 1, examType: 1, enrollment: 1, subject: 1 },
//   { unique: true }
// );

// export const Result = mongoose.model("Result", resultSchema);

import mongoose, { Schema } from "mongoose";
import { GRADE_SCALE, FAIL_GRADE } from "../constant.js";

const subjectMarkSchema = new Schema(
  {
    subject: { type: Schema.Types.ObjectId, ref: "Subject", required: true },
    creditHours: { type: Number, required: true, min: 0 }, // copied from Subject when entered
    fullMarks: { type: Number, required: true, min: 1 },
    passMarks: { type: Number, required: true, min: 0 },
    marksObtained: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (v) {
          return v <= this.fullMarks;
        },
        message: "marksObtained cannot be more than fullMarks",
      },
    },

    // calculated by the backend, never taken from the request
    percentage: Number,
    grade: String,
    gradePoint: Number,
    status: { type: String, enum: ["pass", "fail"] },
  },
  { _id: false }
);

const resultSchema = new Schema(
  {
    academicYear: {
      type: Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: true,
    },
    examType: {
      type: String,
      enum: ["internal", "midterm", "final"],
      required: true,
    },
    enrollment: {
      type: Schema.Types.ObjectId,
      ref: "Enrollment",
      required: true,
    },
    subjects: [subjectMarkSchema],

    // calculated by the backend
    totalFullMarks: Number,
    totalObtained: Number,
    percentage: Number,
    totalCredits: Number,
    totalGradePoints: Number, // sum of gradePoint × creditHours
    sgpa: Number,
    result: { type: String, enum: ["pass", "fail"] },

    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

resultSchema.index(
  { academicYear: 1, examType: 1, enrollment: 1 },
  { unique: true }
);

const round = (n) => Math.round(n * 100) / 100;

// runs on create() and save(): derived fields are always rebuilt from the marks
resultSchema.pre("validate", function () {
  let full = 0,
    got = 0,
    credits = 0,
    points = 0,
    failed = false;

  for (const s of this.subjects) {
    s.percentage = round((s.marksObtained / s.fullMarks) * 100);
    const passed = s.marksObtained >= s.passMarks;
    const band = passed
      ? GRADE_SCALE.find((g) => s.percentage >= g.min)
      : FAIL_GRADE;

    s.grade = band.grade;
    s.gradePoint = band.point;
    s.status = passed ? "pass" : "fail";
    if (!passed) failed = true;

    full += s.fullMarks;
    got += s.marksObtained;
    credits += s.creditHours;
    points += s.gradePoint * s.creditHours;
  }

  this.totalFullMarks = full;
  this.totalObtained = got;
  this.percentage = full ? round((got / full) * 100) : 0;
  this.totalCredits = credits;
  this.totalGradePoints = round(points);
  this.sgpa = credits ? round(points / credits) : 0;
  this.result = failed ? "fail" : "pass";
});

export const Result = mongoose.model("Result", resultSchema);
