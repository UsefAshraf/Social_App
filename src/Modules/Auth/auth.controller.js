import * as authenticationService from "./Services/authentication.service.js"
import { Router } from "express";

const authcontroller = Router();

authcontroller.post("/signup",authenticationService.SignUpService);
authcontroller.post("/confirm-email",authenticationService.ConfirmEmailService);
authcontroller.post("/signin",authenticationService.SignInService);
authcontroller.post("/google-login",authenticationService.GmailLoginService);
authcontroller.post("/google-signup",authenticationService.GmailRegistrationService);
export default authcontroller;

