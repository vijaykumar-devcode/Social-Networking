const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
};

const generateResetToken = () => {
    // 6-character uppercase alphanumeric token
    return crypto.randomBytes(3).toString('hex').toUpperCase();
};

const formatUser = (user) => {
    const obj = user.toObject ? user.toObject() : { ...user };
    delete obj.password;
    delete obj.passwordResetToken;
    delete obj.passwordResetExpires;
    return obj;
};

module.exports = { generateToken, generateResetToken, formatUser };
