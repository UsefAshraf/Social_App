import { Router } from "express";
import * as UserServices from "./Services/user.service.js";
import { Multer } from "../../Middleware/multer.middleware.js";
import { ImageExtensions } from "../../constants/constants.js";
import { errorHandler } from "../../Middleware/error-handler.middleware.js";
import { authenticationMiddleware } from "../../Middleware/authentication.middleware.js";
import { MulterHost } from "../../Middleware/multer.middleware.js";

const userController = Router();

userController.post("/upload-file",authenticationMiddleware(),Multer("Users/Profile",ImageExtensions).single('profile'),errorHandler(UserServices.uploadProfilePicture));
userController.patch("/upload-covers",authenticationMiddleware(),Multer("Users/Covers",ImageExtensions).array('covers',3),errorHandler(UserServices.uploadCoverPicture));
userController.patch("/upload-file-host",authenticationMiddleware(),MulterHost(ImageExtensions).single('profile'),errorHandler(UserServices.uploadProfilePictureCloud));
// userController.patch("/update-profile",authenticationMiddleware(),errorHandler(UserServices.updateProfile));
userController.patch("/upload-cover-host",authenticationMiddleware(),MulterHost(ImageExtensions).array('covers',3),errorHandler(UserServices.uploadCoverPictureCloud));
export default userController;  