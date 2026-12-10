import User from '../models/userModel.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

process.loadEnvFile();

// Register a new user
export async function registerUser(req, res) {
    const { email, mdp } = req.body;

    try {
        // Check if the user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "User already exists" });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(mdp, 10);

        // Create a new user
        const newUser = new User({ email, mdp: hashedPassword });
        await newUser.save();

        res.status(201).json({ success: true, message: "User registered successfully", data: newUser });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error registering user " + err });
    }
}

// Login a user
export async function loginUser(req, res) {
    const { email, mdp } = req.body;

    try {
        // Find the user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid email or password" });
        }

        // Compare the provided password with the hashed password
        const isMatch = await bcrypt.compare(mdp, user.mdp);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Invalid email or password" });
        }

        // Generate a JWT token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.status(200).json({ success: true, message: "Login successful", token });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error logging in user " + err });
    }
}
