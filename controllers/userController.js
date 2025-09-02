import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Car from "../models/Car.js";

//Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "24h" });
};

//Register User
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 8) {
      return res
        .status(400)
        .send({ success: false, message: "Fill all the fields correctly" });
    }
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(409)
        .send({ success: false, message: "User already exits" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });
    const token = generateToken(user._id.toString());
    res.status(201).send({ success: true, token });
  } catch (error) {
    console.error(error.message);
    res.status(500).send({ success: false, message: error.message });
  }
};

//Login User

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .send({ success: false, message: "User not found" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .send({ success: false, message: "Invalid credentials" });
    }
    const token = generateToken(user._id.toString());
    res.status(200).send({ success: true, token: token });
  } catch (error) {
    console.error(error.message);
    res.status(500).send({ success: false, message: error.message });
  }
};

//Get user data using Token (JWT)

export const getUserData = async (req, res) => {
  try {
    const { user } = req;
    res.status(200).send({ success: true, user });
  } catch (error) {
    console.error(error.message);
    res.status(500).send({ success: false, message: error.message });
  }
};

//Get all cars
export const getCars = async (req, res) => {
  try {
    const cars = await Car.find({ isAvailable: true });
    if (!cars.length === 0) {
      return res.status(404).send({ success: false, message: "No car found" });
    }
    res.status(200).send({ success: true, cars });
  } catch (error) {
    console.error(error.message);
    res.status(500).send({ success: false, message: error.message });
  }
};
