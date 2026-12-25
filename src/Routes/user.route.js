import { Router } from "express";

// import { verifyjwt } from "../Middlewares/auth.middleware";
// import { registerUser } from "../Controllers/user.controller";
import { registerUser } from "../Controllers/user.controller.js";

const userRouter = Router();

userRouter.route("/register/createAccount").post(registerUser);

export { userRouter };
