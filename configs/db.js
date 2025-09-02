import mongoose from "mongoose";

const connectDB = async () => {
  try {
    mongoose.connection.on("connected", () =>
      console.log("Database Connected")
    );
    await mongoose.connect(`${process.env.MONGOD_URL}/car-rental`);
  } catch (error) {
    console.error(error);
    console.log(error.message);
  }
};

export default connectDB;
