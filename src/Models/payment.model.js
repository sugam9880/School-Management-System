import mongoose, { Schema } from "mongoose";

const paymentSchema = new Schema(
  {
    enrollment: {
      type: Schema.Types.ObjectId,
      ref: "Enrollment",
      required: true,
    },
    feeStructure: {
      type: Schema.Types.ObjectId,
      ref: "FeeStructure",
      required: true,
    },
    amountPaid: { type: Number, required: true, min: 1 },
    method: { type: String, enum: ["cash", "bank", "online"], required: true },
    transactionId: String,
    paidAt: { type: Date, default: Date.now },
    receivedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true },
);

export const Payment = mongoose.model("Payment", paymentSchema);
