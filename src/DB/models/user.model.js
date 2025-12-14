import mongoose from "mongoose";
import {
  genderEnum,
  ProviderEnum,
  systemRoleEnum,
} from "../../constants/constants.js";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: function () {
        return this.provider === ProviderEnum.SYSTEM; // Only required for system users
      },
    },

    phone: String,

    isDeactivated: {
      type: Boolean,
      default: false,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    profilePicture: {
      secure_url:String,
      public_id:String,
      // type: String, // URL or path
      // default: null,
    },

    coverPictures: {
      secure_url:String,
      public_id:String,
      // secure_url:[String],
      // public_id:[String],
      // type: [String],
      // default: [],
    },

    confirmOtp: {
      type: String,
      default: null,
    },

    forgetOtp: {
      type: String,
      default: null,
    },

    role: {
      type: String,
      enum: Object.values(systemRoleEnum),
      default: systemRoleEnum.USER,
    },

    isPublic: {
      type: Boolean,
      default: true,
    },

    DOB: {
      type: Date,
    },

    gender: {
      type: String,
      enum: Object.values(genderEnum),
      default: null,
    },

    provider: {
      type: String,
      enum: Object.values(ProviderEnum),
      default: ProviderEnum.SYSTEM,
    },

    googleImage: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);

export { User };
