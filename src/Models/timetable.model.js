import mongoose, { Schema } from "mongoose";

const timetableSchema = new Schema(
  {
    teachingAssignment: {
      type: Schema.Types.ObjectId,
      ref: "TeachingAssignment",
      required: true,
    },
    day: {
      type: String,
      enum: [
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
      ],
      required: true,
    },
    startTime: { type: String, required: true }, // "10:00"
    endTime: { type: String, required: true }, // "10:45"
  },
  { timestamps: true },
);

timetableSchema.index(
  { teachingAssignment: 1, day: 1, startTime: 1 },
  { unique: true },
);

export const Timetable = mongoose.model("Timetable", timetableSchema);
