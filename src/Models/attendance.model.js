// import mongoose, { Schema } from "mongoose";

// const attendanceSchema = new Schema(
//   {
//     enrollment: {
//       type: Schema.Types.ObjectId,
//       ref: "Enrollment",
//       required: true,
//     },
//     date: { type: Date, required: true }, // save without time, so one record per day
//     status: {
//       type: String,
//       enum: ["present", "absent", "late", "leave"],
//       required: true,
//     },
//     markedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
//   },
//   { timestamps: true },
// );

// attendanceSchema.index({ enrollment: 1, date: 1 }, { unique: true });

// export const Attendance = mongoose.model("Attendance", attendanceSchema);


import mongoose, { Schema } from "mongoose";

const attendanceSchema = new Schema(
  {
    enrollment: {
      type: Schema.Types.ObjectId,
      ref: "Enrollment",
      required: true,
    },
    // which teacher + subject + section this attendance is for
    teachingAssignment: {
      type: Schema.Types.ObjectId,
      ref: "TeachingAssignment",
      required: true,
    },
    date: { type: Date, required: true }, // one day, stored at 00:00 UTC
    status: {
      type: String,
      enum: ["present", "absent", "late", "leave"],
      required: true,
    },
    markedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    remarks: String,
  },
  { timestamps: true }
);

// keep only the date part, so "same day" really means the same day
attendanceSchema.pre("validate", function () {
  if (this.date) this.date.setUTCHours(0, 0, 0, 0);
});

// one record per student, per subject class, per day
attendanceSchema.index(
  { enrollment: 1, teachingAssignment: 1, date: 1 },
  { unique: true }
);

// fast lookups for "this subject's register on this day"
attendanceSchema.index({ teachingAssignment: 1, date: 1 });

export const Attendance = mongoose.model("Attendance", attendanceSchema);