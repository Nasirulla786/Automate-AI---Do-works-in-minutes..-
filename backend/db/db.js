import mongoose from "mongoose";


const connectDb = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Db connect successFully");
  } catch (error) {
    console.error("Db error");
  }
};



export default connectDb
