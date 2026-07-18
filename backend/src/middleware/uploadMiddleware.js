import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";
import AppError from "../utils/AppError.js";

/**
 * Cloudinary storage engine for Multer.
 *
 * Uploaded files go to the "gelana/products" folder in your Cloudinary account.
 * Cloudinary automatically handles format conversion and optimisation.
 * The public_id is a unique timestamp-based string.
 */
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "gelana/products",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    // Transform on upload: cap at 1200px wide, auto quality, auto format
    transformation: [{ width: 1200, crop: "limit", quality: "auto", fetch_format: "auto" }],
    public_id: (_req, file) => {
      const name = file.originalname.replace(/\.[^.]+$/, "").replace(/\s+/g, "-");
      return `${Date.now()}-${name}`;
    },
  },
});

const fileFilter = (_req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError("Only JPEG, PNG and WebP images are allowed.", 400), false);
  }
};

export const uploadProductImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
});
