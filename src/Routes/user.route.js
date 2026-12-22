import { Router } from "express";

import { verifyjwt } from "../Middlewares/auth.middleware";
import { registerUser } from "../Controllers/user.controller";

const userRouter = Router();

userRouter.route("/register/createAccount").post(registerUser);

export { userRouter };
