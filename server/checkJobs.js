
import dotenv from "dotenv";
import mongoose from "mongoose";
import Job from "./models/Job.js";

dotenv.config();

const checkJobs = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Total jobs:", await Job.countDocuments());

    console.log(
      "Remote:",
      await Job.countDocuments({ workMode: "Remote" })
    );

    console.log(
      "On-site:",
      await Job.countDocuments({ workMode: "On-site" })
    );

    console.log(
      "Hybrid:",
      await Job.countDocuments({ workMode: "Hybrid" })
    );

    console.log(
      "Missing workMode:",
      await Job.countDocuments({
        workMode: { $exists: false },
      })
    );
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

checkJobs();
