const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

const router = express.Router();

// https://github.com/auth0/node-jsonwebtoken : JWT token signing instructions
function createToken(user) {
    return jwt.sign(
        { userId: user._id.toString() },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );
}

router.post('/register', async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body;

        if (
            typeof firstName !== 'string' || 
            !firstName.trim() ||
            typeof lastName !== 'string' || 
            !lastName.trim() ||
            typeof email !== 'string' || 
            !email.trim() ||
            typeof password !== 'string' || 
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                error: 'Enter valid information and a password at least 8 characters long.'
            });
        }

        // https://mongoosejs.com/docs/queries.html
        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({
            email: normalizedEmail,
        });

        if (existingUser) {
            return res.status(409).json({
                error: 'Email already associated with an account',
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await User.create({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: normalizedEmail,
            passwordHash,
        });

        const token = createToken(user);
        res.status(201).json({
            message: 'Registration successful',
            token,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
            },
        });
    } catch (error) {
        console.error('Registration error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
            error: 'Email is already registered',
            });
        }

        res.status(500).json({
            error: 'Registration failed',
        });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                error: 'Email and password required',
            });
        }
        const user = await User.findOne({
            email: email.trim().toLowerCase(),
        }).select('+passwordHash');

        if (!user) {
            return res.status(401).json({
                error: 'Invalid email or password',
            });
        }

        // https://www.npmjs.com/package/bcryptjs : bcryptjs documentation
        const validPassword = await bcrypt.compare(password, user.passwordHash);

        if (!validPassword) {
            return res.status(401).json({
                error: 'Invalid email or password',
            });
        }

        const token = createToken(user);
        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
            },
        });
    } catch (error) {
        res.status(500).json({
            error: 'Login failed',
        });
    }
});

module.exports = router;