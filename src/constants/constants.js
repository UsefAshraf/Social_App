export const genderEnum = {
  MALE: "male",
  FEMALE: "female",
  NOT_SPECIFIED: "not_specified",
};

export const systemRoleEnum = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  USER: "user",
};

const { ADMIN, USER, SUPER_ADMIN } = systemRoleEnum;

export const ADMIN_USER = { ADMIN, USER };

export const SUPER_ADMIN_USER = { SUPER_ADMIN, USER };

export const SUPER_ADMIN_ADMIN = { SUPER_ADMIN, ADMIN };

export const SUPER_ADMIN_USER_ADMIN = { SUPER_ADMIN, USER, ADMIN };

export const ProviderEnum = {
  GOOGLE: "google",
  FACEBOOK: "facebook",
  SYSTEM: "SYSTEM",
};

export const ImageExtensions = [
  "image/jpg",
  "image/jpeg",
  "image/gif",
  "image/png",
  "image/webp",
  "image/bmp",
  "image/tiff",
  "image/svg",
];

export const VideoExtension = [
  "video/mp4",
  "video/mov",
  "video/mkv",
  "video/webm",
  "video/avi",
  "video/flv",
  "video/wmv",
];

export const DocumentExtension = [
  "application/pdf",
  "application/json",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
  "text/csv",
  "application/rtf",
];
