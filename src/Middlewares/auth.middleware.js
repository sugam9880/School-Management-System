import { User } from "../Models/user.model";
import {apiError} from "../Utils/apiErrors.js"
import {apiResponse} from "../Utils/apiResponse.js"
import {asyncHandler} from "../Utils/asyncHandler.js"
import jwt from 'jsonwebtoken';


const verifyjwt = asyncHandler(async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");
    console.log("token says", token);

    if (!token) {
      throw new apiError(401, "Doesn't have token!");
    }

    const decodedToken = jwt.verify(token, process.env.ACESS_TOKEN_SECRET);
    console.log("decoded Token", decodedToken);

    const user = await User.findById(decodedToken?._id).select(
      "-password -refreshToken",
    );
    console.log("userrr", user);

    if (!user) {
      // discuss about frontend
      throw new apiError(401, "Invalid Access Token");
    }

    req.user = user; // adding new obj inside req
    next();
  } catch (error) {
    throw new apiError(401, error?.message || "Invalid Access Token");
  }
});

export { verifyjwt };
