import { v2 as cloudinary } from "cloudinary";

/**
 * Configures the Cloudinary SDK from environment variables.
 * This module must be imported before any upload middleware is used.
 *
 * Required env vars:
 *   CLOUDINARY_CLOUD_NAME  — your Cloudinary cloud name
 *   CLOUDINARY_API_KEY     — your Cloudinary API key
 *   CLOUDINARY_API_SECRET  — your Cloudinary API secret
 */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;
