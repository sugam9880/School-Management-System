import mongoose, { Schema } from "mongoose";

const noticeSchema = new Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    audience: [{ type: String, enum: ["teacher", "student", "parent"] }],
    postedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

export const Notice = mongoose.model("Notice", noticeSchema);
