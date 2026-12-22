import mongoose, { Schema } from "mongoose";

const feeStructureSchema = new Schema(
  {
    class: { type: Schema.Types.ObjectId, ref: "Class", required: true },
    academicYear: {
      type: Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: true,
    },
    feeType: {
      type: String,
      enum: ["admission", "tuition", "exam", "other"],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 }, // for the whole year
  },
  { timestamps: true },
);

feeStructureSchema.index(
  { class: 1, academicYear: 1, feeType: 1 },
  { unique: true },
);

export const FeeStructure = mongoose.model("FeeStructure", feeStructureSchema);
