# Social App - Node.js Backend API Documentation

A comprehensive Node.js backend API for a social media application with authentication, user management, and file upload capabilities.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
  - [Authentication](#authentication)
  - [User Management](#user-management)
- [Error Handling](#error-handling)
- [CORS Configuration](#cors-configuration)

---

## ✨ Features

- **User Authentication** (Email/Password & Google OAuth 2.0)
- **Email Verification** with OTP
- **JWT-based Authorization**
- **Profile & Cover Image Upload** (Local & Cloudinary)
- **Secure Password Hashing** with bcrypt
- **Phone Number Encryption**
- **CORS Protection**
- **MongoDB Database**

---

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js v5.2.1
- **Database**: MongoDB (Mongoose v9.0.0)
- **Authentication**: JWT, Google OAuth 2.0
- **File Upload**: Multer v2.0.2
- **Cloud Storage**: Cloudinary v2.8.0
- **Email Service**: Nodemailer v7.0.11
- **Encryption**: bcrypt v6.0.0, crypto-js v4.2.0
- **Validation**: Joi v18.0.2

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Cloudinary account (for cloud uploads)
- Google Cloud Console project (for OAuth)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd SocialApp_Nodejs
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   - Create a `.env` file in the root directory
   - Copy variables from [Environment Variables](#environment-variables) section

4. **Start the server**

   ```bash
   npm start
   # or with nodemon for development
   npx nodemon main.js
   ```

5. **Server will run on**
   ```
   http://localhost:3000
   ```

---

## 🔐 Environment Variables

Create a `.env` file with the following variables:

```env
# Database
MONGO_URI=mongodb://localhost:27017/socialApp

# Server
PORT=3000

# Encryption
ENCRYPTION_SECRET_KEY=your_encryption_secret_key

# JWT Secrets
JWT_SECRET_KEY=your_jwt_secret_key
JWT_SECRET_KEY_CONFIRM=your_confirm_secret_key
JWT_SECRET_KEY_REFRESH=your_refresh_secret_key

# JWT Configuration
JWT_ISSUER=localhost:3000
JWT_AUDIENCE=client_1
ACCESS_TOKEN_EXPIRATION_TIME=1d
REFRESH_TOKEN_EXPIRATION_TIME=7d
RESET_PASSWORD_EXPIRATION_TIME=5m
CONFIRM_EMAIL_EXPIRATION_TIME=5m

# Bcrypt
SALT_ROUNDS=10

# Email Service (Gmail)
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_specific_password

# Google OAuth 2.0
GOOGLE_CLIENT_ID=your_google_client_id

# Cloudinary
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_KEY=your_cloudinary_key
CLOUDINARY_SECRET=your_cloudinary_secret
CLOUDINARY_FOLDER=socialApp
```

---

## 📡 API Endpoints

### Base URL

```
http://localhost:3000
```

---

## 🔑 Authentication

### 1. Sign Up (Email/Password)

Create a new user account with email verification.

- **Endpoint**: `POST /auth/signup`
- **Authentication**: Not required
- **Content-Type**: `application/json`

#### Request Body

```json
{
  "username": "johndoe",
  "email": "john.doe@example.com",
  "password": "SecurePassword123!",
  "phone": "+1234567890",
  "gender": "male",
  "DOB": "1990-01-15",
  "privateAccount": false
}
```

#### Request Fields

| Field          | Type    | Required | Description                          |
| -------------- | ------- | -------- | ------------------------------------ |
| username       | string  | Yes      | Username (min 3 characters)          |
| email          | string  | Yes      | Valid email address                  |
| password       | string  | Yes      | User password                        |
| phone          | string  | Yes      | Phone number (will be encrypted)     |
| gender         | string  | No       | Gender: "male", "female", or "other" |
| DOB            | string  | No       | Date of birth (ISO format)           |
| privateAccount | boolean | No       | Account privacy (default: false)     |

#### Success Response

**Code**: `201 Created`

```json
{
  "message": "User created successfully"
}
```

#### Notes

- A 5-digit OTP will be sent to the provided email
- User must verify email using the `/auth/confirm-email` endpoint
- Password is hashed using bcrypt
- Phone number is encrypted before storage

---

### 2. Confirm Email

Verify email address using OTP sent during signup.

- **Endpoint**: `POST /auth/confirm-email`
- **Authentication**: Not required
- **Content-Type**: `application/json`

#### Request Body

```json
{
  "email": "john.doe@example.com",
  "otp": "12345"
}
```

#### Request Fields

| Field | Type   | Required | Description            |
| ----- | ------ | -------- | ---------------------- |
| email | string | Yes      | User's email address   |
| otp   | string | Yes      | 5-digit OTP from email |

#### Success Response

**Code**: `200 OK`

```json
{
  "message": "Email verified successfully"
}
```

#### Error Responses

**Code**: `400 Bad Request`

```json
{
  "message": "User not found"
}
```

```json
{
  "message": "Invalid otp"
}
```

---

### 3. Sign In (Email/Password)

Authenticate user and receive JWT token.

- **Endpoint**: `POST /auth/signin`
- **Authentication**: Not required
- **Content-Type**: `application/json`

#### Request Body

```json
{
  "email": "john.doe@example.com",
  "password": "SecurePassword123!"
}
```

#### Request Fields

| Field    | Type   | Required | Description          |
| -------- | ------ | -------- | -------------------- |
| email    | string | Yes      | User's email address |
| password | string | Yes      | User's password      |

#### Success Response

**Code**: `200 OK`

```json
{
  "message": "user logged in successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Error Responses

**Code**: `400 Bad Request`

```json
{
  "message": "User not found"
}
```

```json
{
  "message": "Invalid password"
}
```

---

### 4. Google Sign Up

Register a new user using Google OAuth 2.0.

- **Endpoint**: `POST /auth/google-signup`
- **Authentication**: Not required
- **Content-Type**: `application/json`

#### Request Body

```json
{
  "credential": "google_id_token_here"
}
```

#### Request Fields

| Field      | Type   | Required | Description                         |
| ---------- | ------ | -------- | ----------------------------------- |
| credential | string | Yes      | Google ID token from Google Sign-In |

#### Success Response

**Code**: `200 OK`

```json
{
  "message": "user registered successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "John Doe",
    "email": "john.doe@gmail.com",
    "provider": "GOOGLE",
    "isVerified": true,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Error Responses

**Code**: `400 Bad Request`

```json
{
  "message": "Credential missing"
}
```

```json
{
  "message": "Email not verified by Google"
}
```

```json
{
  "message": "email already exist"
}
```

**Code**: `401 Unauthorized`

```json
{
  "message": "Invalid Google token: <error_details>"
}
```

---

### 5. Google Sign In

Authenticate user using Google OAuth 2.0.

- **Endpoint**: `POST /auth/google-login`
- **Authentication**: Not required
- **Content-Type**: `application/json`

#### Request Body

```json
{
  "credential": "google_id_token_here"
}
```

#### Request Fields

| Field      | Type   | Required | Description                         |
| ---------- | ------ | -------- | ----------------------------------- |
| credential | string | Yes      | Google ID token from Google Sign-In |

#### Success Response

**Code**: `200 OK`

```json
{
  "message": "Sign in successful",
  "tokens": {
    "accesstoken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshtoken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Error Responses

**Code**: `400 Bad Request`

```json
{
  "message": "Credential missing"
}
```

```json
{
  "message": "Email not verified by Google"
}
```

```json
{
  "message": "user not found"
}
```

**Code**: `401 Unauthorized`

```json
{
  "message": "Invalid Google token: <error_details>"
}
```

---

## 👤 User Management

All user endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

---

### 1. Upload Profile Picture (Local Storage)

Upload a profile picture to local server storage.

- **Endpoint**: `POST /user/upload-file`
- **Authentication**: Required (JWT)
- **Content-Type**: `multipart/form-data`

#### Request

**Form Data**:

- `profile`: Image file (jpg, jpeg, png, gif, bmp, svg, webp)

#### Success Response

**Code**: `200 OK`

```json
{
  "success": true,
  "message": "Profile picture uploaded successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john.doe@example.com",
    "profilePicture": "http://localhost:3000/Users/Profile/image-1234567890.jpg",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Error Responses

**Code**: `400 Bad Request`

```json
{
  "message": "no files"
}
```

**Code**: `401 Unauthorized`

```json
{
  "message": "Unauthorized"
}
```

---

### 2. Upload Cover Pictures (Local Storage)

Upload up to 3 cover pictures to local server storage.

- **Endpoint**: `PATCH /user/upload-covers`
- **Authentication**: Required (JWT)
- **Content-Type**: `multipart/form-data`

#### Request

**Form Data**:

- `covers`: Image files (max 3 files, jpg, jpeg, png, gif, bmp, svg, webp)

#### Success Response

**Code**: `200 OK`

```json
{
  "success": true,
  "message": "Cover pictures uploaded successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john.doe@example.com",
    "coverPictures": [
      "http://localhost:3000/Users/Covers/cover1-1234567890.jpg",
      "http://localhost:3000/Users/Covers/cover2-1234567891.jpg",
      "http://localhost:3000/Users/Covers/cover3-1234567892.jpg"
    ],
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Error Responses

**Code**: `400 Bad Request`

```json
{
  "message": "No files uploaded"
}
```

---

### 3. Upload Profile Picture (Cloudinary)

Upload a profile picture to Cloudinary cloud storage.

- **Endpoint**: `PATCH /user/upload-file-host`
- **Authentication**: Required (JWT)
- **Content-Type**: `multipart/form-data`

#### Request

**Form Data**:

- `profile`: Image file (jpg, jpeg, png, gif, bmp, svg, webp)

#### Success Response

**Code**: `200 OK`

```json
{
  "success": true,
  "message": "Profile picture uploaded successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john.doe@example.com",
    "profilePicture": {
      "secure_url": "https://res.cloudinary.com/your-cloud/image/upload/v1234567890/socialApp/profile/image.jpg",
      "public_id": "socialApp/profile/image"
    },
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Error Responses

**Code**: `400 Bad Request`

```json
{
  "message": "no files"
}
```

---

### 4. Upload Cover Pictures (Cloudinary)

Upload up to 3 cover pictures to Cloudinary cloud storage.

- **Endpoint**: `PATCH /user/upload-cover-host`
- **Authentication**: Required (JWT)
- **Content-Type**: `multipart/form-data`

#### Request

**Form Data**:

- `covers`: Image files (max 3 files, jpg, jpeg, png, gif, bmp, svg, webp)

#### Success Response

**Code**: `200 OK`

```json
{
  "message": "cover picture uploaded successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john.doe@example.com",
    "coverPictures": [
      {
        "secure_url": "https://res.cloudinary.com/your-cloud/image/upload/v1234567890/socialApp/Users/Covers/cover1.jpg",
        "public_id": "socialApp/Users/Covers/cover1"
      },
      {
        "secure_url": "https://res.cloudinary.com/your-cloud/image/upload/v1234567891/socialApp/Users/Covers/cover2.jpg",
        "public_id": "socialApp/Users/Covers/cover2"
      }
    ],
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Error Responses

**Code**: `400 Bad Request`

```json
{
  "message": "no files uploaded"
}
```

---

## 🚨 Error Handling

The API uses standard HTTP status codes:

| Status Code | Description                          |
| ----------- | ------------------------------------ |
| 200         | Success                              |
| 201         | Created                              |
| 400         | Bad Request - Invalid input          |
| 401         | Unauthorized - Invalid/missing token |
| 404         | Not Found                            |
| 500         | Internal Server Error                |

### Common Error Response Format

```json
{
  "message": "Error description here"
}
```

---

## 🌐 CORS Configuration

The API has CORS enabled for the following origins:

- `http://localhost:4200` (Angular)
- `http://localhost:5173` (Vite)
- `http://localhost:3000` (React)
- API testing tools (Postman, Insomnia)

To add more origins, update the `whitelist` array in `main.js`.

---

## 📝 Data Models

### User Schema

```javascript
{
  username: String (required, min 3 chars),
  email: String (required, unique),
  password: String (required for system users),
  phone: String (encrypted),
  isDeactivated: Boolean (default: false),
  isVerified: Boolean (default: false),
  profilePicture: {
    secure_url: String,
    public_id: String
  },
  coverPictures: {
    secure_url: String,
    public_id: String
  },
  confirmOtp: String,
  forgetOtp: String,
  role: String (enum: USER, ADMIN),
  isPublic: Boolean (default: true),
  DOB: Date,
  gender: String (enum: male, female, other),
  provider: String (enum: SYSTEM, GOOGLE),
  googleImage: String,
  timestamps: true (createdAt, updatedAt)
}
```

---

## 🔒 Authentication Flow

### Email/Password Flow

1. User signs up with `/auth/signup`
2. System sends OTP to email
3. User verifies email with `/auth/confirm-email`
4. User signs in with `/auth/signin`
5. System returns JWT token
6. User includes token in subsequent requests

### Google OAuth Flow

1. User authenticates with Google on frontend
2. Frontend receives Google ID token
3. User sends token to `/auth/google-signup` (first time) or `/auth/google-login`
4. System verifies token with Google
5. System returns JWT tokens
6. User includes access token in subsequent requests

---

## 📦 File Upload Specifications

### Supported Image Formats

- JPG/JPEG
- PNG
- GIF
- BMP
- SVG
- WEBP

### Upload Limits

- **Profile Picture**: 1 file
- **Cover Pictures**: Maximum 3 files

### Storage Options

1. **Local Storage**: Files stored in `Users/Profile` and `Users/Covers` directories
2. **Cloudinary**: Files uploaded to cloud with organized folder structure

---

## 🧪 Testing the API

### Using cURL

**Sign Up Example**:

```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john.doe@example.com",
    "password": "SecurePassword123!",
    "phone": "+1234567890",
    "gender": "male"
  }'
```

**Sign In Example**:

```bash
curl -X POST http://localhost:3000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePassword123!"
  }'
```

**Upload Profile Picture Example**:

```bash
curl -X POST http://localhost:3000/user/upload-file \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "profile=@/path/to/image.jpg"
```

### Using Postman

1. Import the endpoints into Postman
2. Set up environment variables for `BASE_URL` and `TOKEN`
3. For authenticated requests, add token to Authorization header:
   - Type: Bearer Token
   - Token: `<your_jwt_token>`

---

## 📄 License

ISC

---

## 👨‍💻 Author

Social App Development Team

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

---

## ⭐ Show your support

Give a ⭐️ if this project helped you!

---

**Note**: This is a development API. For production deployment, ensure you:

- Use strong, unique secret keys
- Enable HTTPS
- Implement rate limiting
- Add input validation middleware
- Set up proper logging
- Configure production database
- Secure environment variables
- Implement refresh token rotation
- Add API versioning
