import { apiError } from "../Utils/apiErrors.js";
import { apiResponse } from "../Utils/apiResponse.js";
import { asyncHandler } from "../Utils/asyncHandler.js";
import { User } from "../Models/user.model.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);

    const accessToken = user.generateAccessToken();

    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new apiError(500, "Sorry Something Went Wrong ");
  }
};

const registerStudent = asyncHandler(async (req, res) => {
  const {
    userName,
    fullName,
    email,
    password,
    address,
    phone,
    gender,
    rollno,
    course,
    section,
    avatar,
    coverImage,
  } = req.body;

  if (
    [userName, fullName, email, password].some((field) => field.trim() == "")
  ) {
    throw new apiError(400, "All Field are Required");
  }

  const existerUser = await User.findOne({
    $or: [{ userName }, { email }],
  });

  if (existerUser) {
    throw new apiError(
      409,
      "User with this userName or email exist, Please simply login using the login button downside"
    );
  }

  const userDB = await User.create({
    fullName,
    userName: userName.toLowerCase(),
    email: email.toLowerCase(),
    password,
    phone,
    address,
    rollno,
    gender,
    avatar,
    course,
    section,
    coverImage,
    role: "studnet",
  });

  const userCreated = await User.findById(userDB._id).select("-password ");

  if (!userCreated) {
    throw new apiError(500, "User Not Registered, Please Try again.....");
  }
  return res
    .status(201)
    .json(new apiResponse(200, { userCreated }, "userCreatedSuccessfully"));
});
const registerTeacher = asyncHandler(async (req, res) => {
  const {
    userName,
    fullName,
    email,
    password,
    address,
    phone,
    employeeId,
    salary,
    gender,
    joiningDate,
    experience,
    qualification,
    avatar,
    coverImage,
  } = req.body;

  if (
    [userName, fullName, email, password].some((field) => field.trim() == "")
  ) {
    throw new apiError(400, "All Field are Required");
  }

  const existerUser = await User.findOne({
    $or: [{ userName }, { email }],
  });

  if (existerUser) {
    throw new apiError(
      409,
      "User with this userName or email exist, Please simply login using the login button downside"
    );
  }

  const userDB = await User.create({
    fullName,
    userName: userName.toLowerCase(),
    email: email.toLowerCase(),
    password,
    phone,
    address,
    gender,
    employeeId,
    salary,
    joiningDate,
    experience,
    qualification,
    avatar,
    coverImage,
    role: "teacher",
  });

  const userCreated = await User.findById(userDB._id).select("-password ");

  if (!userCreated) {
    throw new apiError(500, "User Not Registered, Please Try again.....");
  }
  return res
    .status(201)
    .json(new apiResponse(200, { userCreated }, "userCreatedSuccessfully"));
});
const registerStaff = asyncHandler(async (req, res) => {
  const {
    userName,
    fullName,
    email,
    password,
    address,
    phone,
    staffId,
    gender,
    joiningDate,
    salary,
    avatar,
    coverImage,
  } = req.body;

  if (
    [userName, fullName, email, password].some((field) => field.trim() == "")
  ) {
    throw new apiError(400, "All Field are Required");
  }

  const existerUser = await User.findOne({
    $or: [{ userName }, { email }],
  });

  if (existerUser) {
    throw new apiError(
      409,
      "User with this userName or email exist, Please simply login using the login button downside"
    );
  }

  const userDB = await User.create({
    fullName,
    userName: userName.toLowerCase(),
    email: email.toLowerCase(),
    password,
    phone,
    address,
    staffId,
    salary,
    gender,
    joiningDate,
    avatar,
    coverImage,
    role: "staff",
  });

  const userCreated = await User.findById(userDB._id).select("-password ");

  if (!userCreated) {
    throw new apiError(500, "User Not Registered, Please Try again.....");
  }
  return res
    .status(201)
    .json(new apiResponse(200, { userCreated }, "userCreatedSuccessfully"));
});

const Studentlogin = asyncHandler(async (req, res) => {
  const { userName, email, rollno, password } = req.body;

  if (!(userName, email, rollno, password)) {
    throw new apiError(400, "all the fields are required");
  }

  const user = await User.find({
    email,
    userName,
    rollno,
  });

  if (!user) {
    throw new apiError(500, "Data not found");
  }

  const isPasswordCorrect = await user.isPasswordCorrect(password);

  if (!isPasswordCorrect) {
    throw new apiError(401, "Password didn't matched");
  }

  const { accessToken, refreshToken } = generateAccessAndRefreshToken(user._id);
  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );
  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "none",
  };

  return res
    .status(201)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(new apiResponse(201, { loggedInUser }, "successfully loggedIn"));
});
const Teacherslogin = asyncHandler(async (req, res) => {
  const { userName, email, employeeId, password } = req.body;

  if (!(userName, email, employeeId, password)) {
    throw new apiError(400, "all the fields are required");
  }

  const user = await User.find({
    email,
    userName,
    employeeId,
  });

  if (!user) {
    throw new apiError(500, "Data not found");
  }

  const isPasswordCorrect = await user.isPasswordCorrect(password);

  if (!isPasswordCorrect) {
    throw new apiError(401, "Password didn't matched");
  }

  const { accessToken, refreshToken } = generateAccessAndRefreshToken(user._id);
  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );
  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "none",
  };

  return res
    .status(201)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(new apiResponse(201, { loggedInUser }, "successfully loggedIn"));
});
const NonTeachingStafflogin = asyncHandler(async (req, res) => {
  const { userName, email, StaffId, password } = req.body;

  if (!(userName, email, StaffId, password)) {
    throw new apiError(400, "all the fields are required");
  }

  const user = await User.find({
    email,
    userName,
    StaffId,
  });

  if (!user) {
    throw new apiError(500, "Data not found");
  }

  const isPasswordCorrect = await user.isPasswordCorrect(password);

  if (!isPasswordCorrect) {
    throw new apiError(401, "Password didn't matched");
  }

  const { accessToken, refreshToken } = generateAccessAndRefreshToken(user._id);
  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );
  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "none",
  };

  return res
    .status(201)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(new apiResponse(201, { loggedInUser }, "successfully loggedIn"));
});

const logout = asyncHandler(async (req, res) => {
  User.findByIdAndUpdate(req.user._id, {
    $set: {
      refreshToken: undefined,
    },
  });

  const options = {
    httpOnly: true,
    secure: true, // after we do this we cannot modify from front end we can only modify from server
    sameSite: "none",
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new apiResponse(200, {}, "User Logged Out "));
});

export {
  registerStudent,
  registerTeacher,
  registerStaff,
  Studentlogin,
  Teacherslogin,
  NonTeachingStafflogin,
  logout,
};
