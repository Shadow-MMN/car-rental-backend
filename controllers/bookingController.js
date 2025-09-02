import Booking from "../models/Booking.js";
import Car from "../models/Car.js";

//Checking availability of car
const checkAvailability = async (car, pickupDate, returnDate) => {
  const pickup = new Date(pickupDate);
  const returned = new Date(returnDate);

  // 🚨 Prevent invalid ranges
  if (returned <= pickup) {
    return false; // invalid booking period
  }

  const bookings = await Booking.find({
    car,
    pickupDate: { $lte: returned },
    returnDate: { $gte: pickup },
  });

  return bookings.length === 0;
};

//Checking availability of cars for given date and location

export const checkAvailabilityOfCar = async (req, res) => {
  try {
    const { location, pickupDate, returnDate } = req.body;
    if (new Date(returnDate) <= new Date(pickupDate)) {
      return res.status(400).send({
        success: false,
        message: "Return date must be after pickup date",
      });
    }
    //fetch all available cars for the given location
    const cars = await Car.find({ location, isAvailable: true });
    //Check car availability for the given date range using promise
    const availableCarsPromises = cars.map(async (car) => {
      const isAvailable = await checkAvailability(
        car._id,
        pickupDate,
        returnDate
      );
      return { ...car._doc, isAvailable: isAvailable };
    });

    let availableCars = await Promise.all(availableCarsPromises);
    availableCars = availableCars.filter((car) => car.isAvailable === true);

    res.status(200).send({ success: true, availableCars });
  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: error.message });
  }
};

//API to create booking
export const createBooking = async (req, res) => {
  try {
    const { _id } = req.user;

    const { car, pickupDate, returnDate } = req.body;

    const isAvailable = await checkAvailability(car, pickupDate, returnDate);

    if (!isAvailable) {
      return res
        .status(400)
        .send({ success: false, message: "Car is not availabile" });
    }

    const carData = await Car.findById(car);

    //Calculate price based on pickupDate and returnDate
    const picked = new Date(pickupDate);
    const returned = new Date(returnDate);
    const noOfDays = Math.ceil((returned - picked) / (1000 * 60 * 60 * 24));
    const price = carData.pricePerDay * noOfDays;

    await Booking.create({
      car,
      owner: carData.owner,
      user: _id,
      pickupDate,
      returnDate,
      price,
    });

    res.status(201).send({ success: true, message: "Booking Created" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: error.message });
  }
};

//Listing User Bookings

export const getUserBookings = async (req, res) => {
  try {
    const { _id } = req.user;
    const bookings = await Booking.find({ user: _id })
      .populate("car")
      .sort({ createdAt: -1 });
    res.status(200).send({ success: true, bookings });
  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: error.message });
  }
};

//Get OwnerBookings
export const getOwnerBookings = async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res
        .status(401)
        .send({
          success: false,
          message: "Unauthorized access. Please log in to continue.",
        });
    }
    const bookings = await Booking.find({ owner: req.user._id })
      .populate("car user")
      .select("-user.password")
      .sort({ createdAt: -1 });
    res.status(200).send({ success: true, bookings });
  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: error.message });
  }
};

//Change Booking Status
export const changeBookingStatus = async (req, res) => {
  try {
    const { _id } = req.user;

    const { bookingId, status } = req.body;

    const booking = await Booking.findById(bookingId);

    if (booking.owner.toString() !== _id.toString()) {
      return res
        .status(401)
        .send({
          success: false,
          message: "Unauthorized access. Please log in to continue.",
        });
    }

    booking.status = status;
    await booking.save();
    res.status(200).send({ success: true, message: "Status updated " });
  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: error.message });
  }
};
