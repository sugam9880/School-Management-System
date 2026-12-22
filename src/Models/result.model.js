import mongoose, { Schema } from "mongoose";

const resultSchema = new Schema(
  {
    exam: { type: Schema.Types.ObjectId, ref: "Exam", required: true },
    enrollment: {
      type: Schema.Types.ObjectId,
      ref: "Enrollment",
      required: true,
    },
    subject: { type: Schema.Types.ObjectId, ref: "Subject", required: true },
    fullMarks: { type: Number, required: true, min: 0 },
    marksObtained: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        // runs on create() and save()
        validator: function (value) {
          return value <= this.fullMarks;
        },
        message: "marksObtained cannot be more than fullMarks",
      },
    },
  },
  { timestamps: true },
);

resultSchema.index({ exam: 1, enrollment: 1, subject: 1 }, { unique: true });

export const Result = mongoose.model("Result", resultSchema);
