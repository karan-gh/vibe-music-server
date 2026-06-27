const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

async function registerUser(req, res) {

    const { username, password, role = "user" } = req.body;
   
    if (username.length < 4 || username.length > 10) {
        return res.status(400).json({
            message: "Username must be 4-10 characters."
        });
    }

    if (password.length < 4 || password.length > 10) {
        return res.status(400).json({
            message: "Password must be 4-10 characters."
        });
    }

    const isUserAlreadyExists = await userModel.findOne({ username });

    if (isUserAlreadyExists) {
        return res.status(409).json({ message: "User already exists" })
    }

    const hash = await bcrypt.hash(password, 10)

    const user = await userModel.create({
        username,
        password: hash,
        role
    })

    const token = jwt.sign(
        {
            id: user._id,
            username: user.username,
            role: user.role,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );


    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });


    res.status(201).json({
        message: "User registered successfully",
        user: {
            id: user._id,
            username: user.username,
            role: user.role,
        }
    })

}


async function loginUser(req, res) {

    const { username, password } = req.body;

    const user = await userModel.findOne({ username });

    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" })
    }


    const isPasswordValid = await bcrypt.compare(password, user.password)


    if (!isPasswordValid) {
        return res.status(401).json({ message: "Wrong Password!!" })
    }

    const token = jwt.sign(
        {
            id: user._id,
            username: user.username,
            role: user.role,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );

    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });


    res.status(200).json({
        message: "Logged in successfully",
        user: {
            id: user._id,
            username: user.username,
            role: user.role,
        }
    })

}

async function logoutUser(req, res) {

    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    });

    res.status(200).json({
        message: "Logged out successfully"
    });

}


//after refresh, to get the user details
async function getMe(req, res) {

    const user = await userModel
        .findById(req.user.id)
        .select("-password");

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json({
        message: "Profile fetched successfully",
        user
    });

}


module.exports = { registerUser, loginUser, logoutUser, getMe }