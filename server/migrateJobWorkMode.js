
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import Job from "./models/Job.js";

dotenv.config();

const migrateJobWorkMode = async () => {
  try {
    await connectDB();

    const jobs = await Job.find().select("_id location");

    const operations = jobs.map((job) => {
      const location = job.location || "";

      let workMode = "On-site";

      if (/remote/i.test(location)) {
        workMode = "Remote";
      } else if (/hybrid/i.test(location)) {
        workMode = "Hybrid";
      }

      return {
        updateOne: {
          filter: { _id: job._id },
          update: {
            $set: { workMode },
          },
        },
      };
    });

    if (operations.length > 0) {
      await Job.bulkWrite(operations);
    }

    console.log("--------------------------------");
    console.log("Work Mode Migration Complete");
    console.log("--------------------------------");
    console.log("Jobs processed:", jobs.length);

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
      "Total jobs:",
      await Job.countDocuments()
    );

  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

migrateJobWorkMode();
