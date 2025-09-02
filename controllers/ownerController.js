import imagekit from "../configs/imageKit.js";
import Booking from "../models/Booking.js";
import Car from "../models/Car.js";
import User from "../models/User.js";
import fs from "fs";
//Change user's role
export const changeRoleToOwner = async (req, res) => {
  try {
    const { _id } = req.user;
    await User.findByIdAndUpdate(_id, {
      role: "owner",
    });
    res.status(200).send({ success: true, message: "Now you can list cars" });
  } catch (error) {
    console.error(error.message);
    res.status(500).send({ success: false, message: error.message });
  }
};

//Listing all cars
export const addCar = async (req, res) => {
  try {
    const { _id } = req.user;

    let car = JSON.parse(req.body.carData);

    const imageFile = req.file;

    //Upload Image to image kit
    const fileBuffer = fs.readFileSync(imageFile.path);
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: "/cars",
    });

    // Optimization through imagekit URL transformation
    var optimizedImageUrl = imagekit.url({
      path: response.filePath,
      transformation: [
        { width: "1280" }, //Width resizing
        { quality: "auto" }, //Auto Compression
        { format: "webp" }, //Convert to modern format
      ],
    });

    const image = optimizedImageUrl;
    await Car.create({ ...car, owner: _id, image });
    res.status(201).send({ success: true, message: "Car added" });
  } catch (error) {
    console.error(error.message);
    res.status(500).send({ success: false, message: error.message });
  }
};

//List owner cars
export const getOwnerCars = async (req, res) => {
  try {
    const { _id } = req.user;
    const cars = await Car.find({ owner: _id });
    if (!cars) {
      return res.status(404).send({ success: false, message: "No car found" });
    }
    res.status(200).send({ success: true, cars });
  } catch (error) {
    console.error(error.message);
    res.status(500).send({ success: false, message: error.message });
  }
};

//Toggle Car Availability
export const toggleCarAvailability = async (req, res) => {
  try {
    const { _id } = req.user;
    const { carId } = req.body;
    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).send({ success: false, message: "No car found" });
    }
    if (car.owner.toString() !== _id.toString()) {
      return res
        .status(401)
        .send({
          success: false,
          message: "Unauthorized access. Please log in to continue.",
        });
    }
    car.isAvailable = !car.isAvailable;
    await car.save();
    res.status(200).send({ success: true, message: "Availability Toggled" });
  } catch (error) {
    console.error(error.message);
    res.status(500).send({ success: false, message: error.message });
  }
};

//Deleting car
export const deleteCar = async (req, res) => {
  try {
    const { _id } = req.user;
    const { carId } = req.body;
    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).send({ success: false, message: "Car not found" });
    }
    if (car.owner.toString() !== _id.toString()) {
      return res
        .status(401)
        .send({
          success: false,
          message: "Unauthorized access. Please log in to continue.",
        });
    }
    car.owner = null;
    car.isAvailable = false;
    await car.save();
    res.status(200).send({ success: true, message: "Car Removed" });
  } catch (error) {
    console.error(error.message);
    res.status(500).send({ success: false, message: error.message });
  }
};

//Geting Dashboard Data
export const getDashboardData = async (req, res) => {
  try {
    const { _id, role } = req.user;
    if (role !== "owner") {
      return res
        .status(401)
        .send({
          success: false,
          message: "Unauthorized access. Please log in to continue.",
        });
    }
    const cars = await Car.find({ owner: _id });
    if (!cars.length === 0) {
      return res.status(404).send({ success: false, message: "No car found" });
    }
    const bookings = await Booking.find({ owner: _id })
      .populate("car")
      .sort({ createdAt: -1 });
    if (!bookings) {
      return res.status(404).send({ success: false, message: "No car found" });
    }
    const pendingBookings = await Booking.find({
      owner: _id,
      status: "pending",
    });
    const completedBookings = await Booking.find({
      owner: _id,
      status: "confirmed",
    });
    //Calculate monthlyRevenue from bookings where status is confirmed
    const monthlyRevenue = bookings
      .slice()
      .filter((booking) => booking.status === "confirmed")
      .reduce((acc, booking) => acc + booking.price, 0);

    const dashboardData = {
      totalCars: cars.length,
      totalBookings: bookings.length,
      pendingBookings: pendingBookings.length,
      completedBookings: completedBookings.length,
      recentBookings: bookings.slice(0, 3),
      monthlyRevenue,
    };
    res.status(200).send({ success: true, dashboardData });
  } catch (error) {
    console.error(error.message);
    res.status(500).send({ success: false, message: error.message });
  }
};

//Updating User Image

export const updateUserImage = async (req, res) => {
  try {
    const { _id, role } = req.user;

    const imageFile = req.file;

    //Upload Image to image kit
    const fileBuffer = fs.readFileSync(imageFile.path);
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: "/users",
    });

    // Optimization through imagekit URL transformation
    var optimizedImageUrl = imagekit.url({
      path: response.filePath,
      transformation: [
        { width: "400" }, //Width resizing
        { quality: "auto" }, //Auto Compression
        { format: "webp" }, //Convert to modern format
      ],
    });

    const image = optimizedImageUrl;

    await User.findByIdAndUpdate(_id, { image });
    res.status(200).send({ success: true, message: "Image Updated" });
  } catch (error) {
    console.error(error.message);
    res.status(500).send({ success: false, message: error.message });
  }
};
