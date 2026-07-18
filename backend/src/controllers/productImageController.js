import {
  getImagesByProductId,
  addImage,
  updateImage as updateImageService,
  deleteImage as deleteImageService,
} from "../services/productImageService.js";
import cloudinary from "../config/cloudinary.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/AppError.js";

export const getProductImages = catchAsync(async (req, res, next) => {
  const images = await getImagesByProductId(req.params.productId);
  res.status(200).json(images);
});

export const addProductImage = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError("Image file is required", 400));
  }

  // multer-storage-cloudinary puts the Cloudinary HTTPS URL in req.file.path
  // and the public_id in req.file.filename
  const imageData = {
    ...req.body,
    image_url: req.file.path,          // full Cloudinary HTTPS URL
    cloudinary_public_id: req.file.filename, // stored so we can delete later
  };

  const image = await addImage(req.params.productId, imageData);
  res.status(201).json(image);
});

export const updateImage = catchAsync(async (req, res, next) => {
  const image = await updateImageService(req.params.id, req.body);
  if (!image) {
    return next(new AppError("Product image not found", 404));
  }
  res.status(200).json(image);
});

export const deleteImage = catchAsync(async (req, res, next) => {
  const image = await deleteImageService(req.params.id);
  if (!image) {
    return next(new AppError("Product image not found", 404));
  }

  // Delete the file from Cloudinary if a public_id is stored
  if (image.cloudinary_public_id) {
    await cloudinary.uploader.destroy(image.cloudinary_public_id);
  }

  res.status(204).send();
});
