import jwt from 'jsonwebtoken'

export const generateToken = ({
    puplicClaims,
    registerClaims,
    secretKey=process.env.JWT_SECRET_KEY,
}) => {
    return jwt.sign(puplicClaims,secretKey,registerClaims)
}

export const verifyToken = ({token,secretKey=process.env.JWT_SECRET_KEY}) => {
    return jwt.verify(token,secretKey);
}