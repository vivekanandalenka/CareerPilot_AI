import multer from "multer";

// Store PDF temporarily in memory
const storage = multer.memoryStorage();

// Allow PDF files only
const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === "application/pdf" &&
    file.originalname.toLowerCase().endsWith(".pdf")
  ) {
    return cb(null, true);
  }

  cb(new Error("Only PDF resume files are allowed."));
};

const resumeUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  }
});

export default resumeUpload;