import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 8, select: false },
    phone: String,
    avatar: String,
    gender: { type: String, enum: ["male", "female", "other"] },
    // student only
    rollno: {
      type: Number,
      required: function () {
        return this.role === "student";
      },
    },
    course: {
      type: String,
    },
    section: {
      type: String,
    },
    role: {
      type: String,
      enum: ["admin", "student", "teacher", "staff", "parent"],
      required: true,
    },
    // teachers only
    employeeId: {
      type: String,
      required: function () {
        return this.role === "teacher";
      },
    },
    //staff only
    staffId: {
      type: Number,
      required: function () {
        return this.role === "staff";
      },
    },
    // teacher and staff
    salary: Number,
    joiningDate: Date,
    address: String,
    experience: String,
    qualification: String,
    refreshToken: String,

    isActive: { type: Boolean, default: true },
  },
  { discriminatorKey: "role", timestamps: true }
);

// hash the password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

userSchema.method.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      userName: this.userName,
      fullName: this.fullName,
    },
    process.env.ACESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACESS_TOKEN_EXPIRY,
    }
  );
};

userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    {
      _id: this._id,
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRSH_TOKEN_EXPIRY,
    }
  );
};

export const User = mongoose.model("User", userSchema);
