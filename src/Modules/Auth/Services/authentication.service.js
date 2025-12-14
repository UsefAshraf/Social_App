import { compareSync, hashSync } from "bcrypt";
import { User } from "../../../DB/models/user.model.js";
import { Encryption } from "../../../Utils/encryption.utils.js";
import { emitter } from "../../../Services/send-email.service.js";
import { generateToken } from "../../../Utils/tokens.util.js";
import { v4 as uuidv4 } from "uuid";
import { OAuth2Client } from "google-auth-library";
import { ProviderEnum } from "../../../constants/constants.js";

export const SignUpService = async (req, res, next) => {
  const { username, email, password, phone, gender, DOB, privateAccount } =
    req.body;
  console.log("PORT:", process.env.PORT);
  console.log("SALT_ROUNDS:", +process.env.SALT_ROUNDS);

  //Middleware
  const isEmailExists = await User.findOne({ email });
  if (isEmailExists)
    return res.status(400).json({ message: "email already exists" });

  const hashedPassword = hashSync(password, +process.env.SALT_ROUNDS);

  const encryptedPhone = await Encryption({
    value: phone,
    secretKey: process.env.ENCRYPTION_SECRET_KEY,
  });

  const isPublic = privateAccount ? false : true;

  const otp = Math.floor(10000 + Math.random() * 90000).toString();
  const hashedOtp = hashSync(otp, +process.env.SALT_ROUNDS);

  //   const confirmEmailLink = `${req.protocol}://${req.headers.host}/auth/verify-email/${token}`;

  emitter.emit("SendEmail", {
    to: email,
    subject: "Confirm your email",
    message: {
      html: `
      <h1>Confirm your email</h1>
        <p>${otp}</p>
    `,
    },
  });

  const user = new User({
    username,
    email,
    password: hashedPassword,
    phone: encryptedPhone,
    isPublic,
    DOB,
    gender,
    confirmOtp: hashedOtp,
  });

  await user.save();

  return res.status(201).json({ message: "User created successfully" });
};

export const SignInService = async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) return res.status(400).json({ message: "User not found" });

  const isPasswordMatched = await compareSync(password, user.password);

  if (!isPasswordMatched)
    return res.status(400).json({ message: "Invalid password" });

  const token = await generateToken({
    puplicClaims: {
      id: user._id,
      role: user.role,
    },
    registerClaims: {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRATION_TIME,
      jwtid: uuidv4(),
    },
    secretKey: process.env.JWT_SECRET_KEY,
  });

  return res.status(200).json({ message:"user logged in successfully",token });
};

export const ConfirmEmailService = async (req, res, next) => {
  const { otp, email } = req.body;

  const user = await User.findOne({ email });

  if (!user) return res.status(400).json({ message: "User not found" });

  const isOtpMatched = await compareSync(otp, user.confirmOtp);

  if (!isOtpMatched) return res.status(400).json({ message: "Invalid otp" });

  user.isVerified = true;
  user.confirmOtp = null;

  await user.save();

  return res.status(200).json({ message: "Email verified successfully" });
};

//oAuth 2.0

//clientID for fronend and back

export const GmailLoginService = async (req, res) => {
  try {
    const { credential } = req.body;

    console.log("=== Google Login Debug ===");
    console.log("Credential received:", credential ? "YES" : "NO");
    console.log("Credential:", credential);

    console.log("GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID);

    if (!credential) {
      return res.status(400).json({ message: "Credential missing" });
    }

    const client = new OAuth2Client();

    const token = credential;
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    console.log(payload);
    const userid = payload["name"];
    console.log("Google payload email:", payload.email);

    const { email_verified, email } = payload;
    if (!email_verified)
      return res.status(400).json({ message: "Email not verified by Google" });

    const user = await User.findOne({ email, provider: ProviderEnum.GOOGLE });
    if (!user) return res.status(400).json({ message: "user not found" });

    const accesstoken = generateToken({
      publicClaims: { _id: user._id },
      registerClaims: {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRATION_TIME,
        jwtid: uuidv4(),
      },
      secretKey: process.env.JWT_SECRET_KEY,
    });

    const refreshtoken = generateToken({
      publicClaims: { _id: user._id },
      registerClaims: {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRATION_TIME,
        jwtid: uuidv4(),
      },
      secretKey: process.env.JWT_SECRET_KEY_REFRESH,
    });

    console.log("user logged in successfully");
    console.log(accesstoken);
    console.log(refreshtoken);
    
    return res.status(200).json({
      message: "Sign in successful",
      tokens: { accesstoken, refreshtoken },
    });
  } catch (error) {
    console.error("Google login error:", error.message);
    console.error("Full error:", error);
    return res
      .status(401)
      .json({ message: "Invalid Google token: " + error.message });
  }
};
// export const GmailLoginService = async (req, res) => {
//   try {
//     const { credential } = req.body;

//     console.log("=== Google Login Debug ===");
//     console.log("Credential received:", credential ? "YES" : "NO");

//     if (!credential) {
//       return res.status(400).json({ message: "Credential missing" });
//     }

//     // Initialize OAuth2Client with your client ID
//     const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

//     // Verify Google Token
//     const ticket = await client.verifyIdToken({
//       idToken: credential,
//       audience: process.env.GOOGLE_CLIENT_ID,
//     });

//     const payload = ticket.getPayload();
//     console.log("Google payload:", payload);

//     const { email_verified, email, name, picture } = payload;

//     if (!email_verified) {
//       return res.status(400).json({ message: "Email not verified by Google" });
//     }

//     console.log("Looking for user with email:", email);

//     // Find user with Google provider
//     const user = await User.findOne({ email, provider: ProviderEnum.GOOGLE });

//     if (!user) {
//       return res.status(400).json({
//         message: "User not found. Please sign up first."
//       });
//     }

//     console.log("User found:", user.email);

//     // Generate access token (this is what frontend expects as 'token')
//     const accesstoken = generateToken({
//       publicClaims: { _id: user._id, role: user.role },
//       registerClaims: {
//         expiresIn: process.env.ACCESS_TOKEN_EXPIRATION_TIME,
//         jwtid: uuidv4(),
//       },
//       secretKey: process.env.JWT_SECRET_KEY,
//     });

//     // Optional: Generate refresh token
//     const refreshtoken = generateToken({
//       publicClaims: { _id: user._id },
//       registerClaims: {
//         expiresIn: process.env.REFRESH_TOKEN_EXPIRATION_TIME,
//         jwtid: uuidv4(),
//       },
//       secretKey: process.env.JWT_SECRET_KEY_REFRESH,
//     });

//     console.log("User logged in successfully:", email);

//     // Return response matching what frontend expects
//     return res.status(200).json({
//       message: "Sign in successful",
//       token: accesstoken,  // Frontend expects 'token', not 'tokens'
//       user: {
//         id: user._id,
//         username: user.username,
//         email: user.email,
//         profilePicture: picture
//       }
//     });

//   } catch (error) {
//     console.error("Google login error:", error.message);
//     console.error("Full error:", error);
//     return res.status(401).json({
//       message: "Invalid Google token: " + error.message
//     });
//   }
// };

// export const GmailLoginService = async (req, res) => {
//   try {
//     const { credential } = req.body;

//     console.log("=== Google Login Debug ===");
//     console.log("Credential received:", credential ? "YES" : "NO");
//     console.log("Credential length:", credential?.length);

//     if (!credential) {
//       return res.status(400).json({ message: "Credential missing" });
//     }

//     console.log("GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID);
//     console.log("Environment check:", {
//       hasClientId: !!process.env.GOOGLE_CLIENT_ID,
//       hasJwtSecret: !!process.env.JWT_SECRET_KEY,
//       hasJwtRefreshSecret: !!process.env.JWT_SECRET_KEY_REFRESH
//     });

//     // Initialize OAuth2Client with your client ID
//     const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

//     console.log("Attempting to verify token...");

//     // Verify Google Token
//     const ticket = await client.verifyIdToken({
//       idToken: credential,
//       audience: process.env.GOOGLE_CLIENT_ID,
//     });

//     const payload = ticket.getPayload();
//     console.log("✅ Token verified successfully!");
//     console.log("Google payload:", {
//       email: payload.email,
//       name: payload.name,
//       email_verified: payload.email_verified,
//       sub: payload.sub
//     });

//     const { email_verified, email, name, picture } = payload;

//     if (!email_verified) {
//       console.log("❌ Email not verified by Google");
//       return res.status(400).json({ message: "Email not verified by Google" });
//     }

//     console.log("Looking for user with email:", email, "and provider:", ProviderEnum.GOOGLE);

//     // Find user with Google provider
//     const user = await User.findOne({ email, provider: ProviderEnum.GOOGLE });

//     console.log("User query result:", user ? "FOUND" : "NOT FOUND");

//     if (!user) {
//       // Debug: Check if user exists with different provider
//       const anyUser = await User.findOne({ email });
//       if (anyUser) {
//         console.log("⚠️ User exists but with provider:", anyUser.provider);
//         return res.status(400).json({
//           message: `Account exists with ${anyUser.provider} login. Please use ${anyUser.provider} to sign in.`
//         });
//       }

//       console.log("❌ No user found with this email");
//       return res.status(400).json({
//         message: "User not found. Please sign up first."
//       });
//     }

//     console.log("✅ User found:", {
//       id: user._id,
//       email: user.email,
//       username: user.username,
//       provider: user.provider
//     });

//     // Generate access token
//     console.log("Generating access token...");
//     const accesstoken = generateToken({
//       publicClaims: { _id: user._id, role: user.role },
//       registerClaims: {
//         expiresIn: process.env.ACCESS_TOKEN_EXPIRATION_TIME,
//         jwtid: uuidv4(),
//       },
//       secretKey: process.env.JWT_SECRET_KEY,
//     });

//     console.log("✅ Access token generated");

//     // Optional: Generate refresh token
//     const refreshtoken = generateToken({
//       publicClaims: { _id: user._id },
//       registerClaims: {
//         expiresIn: process.env.REFRESH_TOKEN_EXPIRATION_TIME,
//         jwtid: uuidv4(),
//       },
//       secretKey: process.env.JWT_SECRET_KEY_REFRESH,
//     });

//     console.log("✅ Refresh token generated");
//     console.log("✅ User logged in successfully:", email);

//     // Return response
//     return res.status(200).json({
//       message: "Sign in successful",
//       token: accesstoken,
//       user: {
//         id: user._id,
//         username: user.username,
//         email: user.email,
//         profilePicture: picture
//       }
//     });

//   } catch (error) {
//     console.error("❌ Google login error occurred!");
//     console.error("Error name:", error.name);
//     console.error("Error message:", error.message);
//     console.error("Error stack:", error.stack);

//     return res.status(401).json({
//       message: "Invalid Google token: " + error.message
//     });
//   }
// };

export const GmailRegistrationService = async (req, res) => {
  try {
    const { credential } = req.body;

    console.log("=== Google Login Debug ===");
    console.log("Credential received:", credential ? "YES" : "NO");
    console.log("Credential:", credential);

    console.log("GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID);

    if (!credential) {
      return res.status(400).json({ message: "Credential missing" });
    }

    const client = new OAuth2Client();

    const token = credential;
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const userid = payload["sub"];
    console.log("Google payload email:", payload.email);
    const { email_verified, email, name } = payload;
    if (!email_verified)
      return res.status(400).json({ message: "Email not verified by Google" });

    const isEmailExists = await User.findOne({ email });
    if (isEmailExists)
      return res.status(400).json({ message: "email already exist" });

    const user = new User({
      username: name,
      email,
      provider: ProviderEnum.GOOGLE,
      isVerified: true,
      password: hashSync(uuidv4(), +process.env.SALT_ROUNDS),
    });
    await user.save();
    res.status(200).json({ message: "user registered successfully", user });
  } catch (err) {
    return res
      .status(401)
      .json({ message: "Invalid Google token: " + error.message });
  }
};
