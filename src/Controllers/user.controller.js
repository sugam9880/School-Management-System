import { apiError } from "../Utils/apiErrors";
import { apiResponse } from "../Utils/apiResponse";
import { asyncHandler } from "../Utils/asyncHandler";
import { User } from "../Models/user.model";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const registerUser = asyncHandler(async (req, res) => {
  const {
    userName,
    fullName,
    email,
    password,
    address,
    phone,
    gender,
    avatar,
    coverImage,
  } = req.body;

  if (
    [userName, fullName, email, password, avatar].some(
      (field) => field.trim() == ""
    )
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
    avatar,
    coverImage,
  });

  const userCreated = await User.findById(userDB._id).select(
    "-password -refreshToken"
  );

  if (!userCreated) {
    throw new apiError(500, "User Not Registered, Please Try again.....");
  }
  return res
    .status(201)
    .json(new apiResponse(200, { userCreated }, "userCreatedSuccessfully"));
});

export { registerUser };
