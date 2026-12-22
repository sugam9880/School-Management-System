import mongoose, { Schema } from "mongoose";

const submissionSchema = new Schema(
  {
    assignment: {
      type: Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },
    student: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    fileUrl: { type: String, required: true },
    marks: { type: Number, min: 0 },
    feedback: String,
  },
  { timestamps: true },
);

submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });

export const Submission = mongoose.model("Submission", submissionSchema);
