# Image Setup & Architecture

This document outlines the image handling architecture for the Gelana Stationery & Repair project, specifically focusing on Cloudinary integration and how product images are managed.

## Current Image Architecture

The application uses **Cloudinary** for image storage and delivery. Images are no longer stored on the local filesystem or loaded from Unsplash placeholders.

- **Frontend**: Submits images as `multipart/form-data`.
- **Backend**: Uses `multer` and `multer-storage-cloudinary` to intercept file uploads.
- **Database**: PostgreSQL (`products` and `product_images` tables).
- **Storage**: Cloudinary securely hosts the images and provides an optimized HTTPS URL.

## Cloudinary Setup

Cloudinary is configured via the `.env` file in the `backend` directory.

### Environment Variables
```env
CLOUDINARY_CLOUD_NAME=lggovb15
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

These variables are consumed by `backend/src/config/cloudinary.js`, which configures the global Cloudinary SDK.

## How Uploads Work

Image uploading is **fully automated** through the backend API. 

1. **Admin Action**: An admin adds or edits a product in the Dashboard and selects an image file.
2. **Middleware**: The `uploadMiddleware.js` (`upload.single('image')`) intercepts the request.
3. **Cloudinary Storage**: The file is streamed directly to Cloudinary (folder: `gelana_products`).
4. **Controller Processing**: The `productImageController.js` receives the Cloudinary URL (`req.file.path`) and public ID (`req.file.filename`).
5. **Database Update**: The product's `thumbnail_url` is updated in the `products` table, and the full record is inserted/updated in the `product_images` table.

## How to Replace Product Images

### Using the Admin Dashboard (Manual)
1. Go to **Admin Dashboard -> Products**.
2. Click the **Edit** (pen icon) next to a product.
3. In the Product Form Modal, click to upload a new image.
4. Save changes. The old image will automatically be removed from Cloudinary and replaced with the new one.

## How to Upload New Products

When creating a new product via the Admin Dashboard, simply select an image from your local system. The Cloudinary upload will happen automatically when you submit the form. No additional steps are required.

## How to Regenerate / Automate Images

To replace all placeholder images with real, dynamic images automatically, a synchronization script has been provided.

### The Sync Script
The script `backend/scripts/sync_images.js` will:
1. Connect to your local PostgreSQL database.
2. Iterate through all products.
3. Download realistic, royalty-free product images from the web using `googlethis`.
4. Upload them directly to Cloudinary.
5. Update your database with the new Cloudinary URLs.

**To run it:**
```bash
cd backend
node scripts/sync_images.js
```

## How to Sync Database

If you modify the database manually, ensure you update both tables:
1. `products.thumbnail_url`
2. `product_images.image_url` and `product_images.cloudinary_public_id` (so they can be deleted later).

When adding a product manually via SQL, run the `sync_images.js` script to auto-fetch an image for it.

## Common Mistakes

- **Missing Cloudinary Environment Variables**: If `.env` is missing the `CLOUDINARY_*` keys, the application will crash on startup or uploads will fail.
- **Uploading Base64 directly**: Do not store Base64 strings in the database. Always pass files through the `/api/upload` or product endpoints so `multer-storage-cloudinary` can process them.
- **Deleting Images Manually on Cloudinary**: If you delete an image directly in the Cloudinary UI, the database will still hold the old URL, resulting in a broken image link. Always delete/replace via the Admin UI.

## Troubleshooting

- **Image not appearing after upload?**
  - Check the Network tab in DevTools. Ensure the upload request returns a `200 OK`.
  - Check the backend console for Cloudinary connection errors.
  
- **Images taking too long to load?**
  - Cloudinary automatically optimizes images, but if a raw image was uploaded without proper transformations, it might be large. Currently, the backend limits uploads to 5MB.

- **Upload fails with `500 Internal Server Error`?**
  - Ensure your `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` are correct.
  - Verify your `.env` file is being loaded correctly by the backend.
