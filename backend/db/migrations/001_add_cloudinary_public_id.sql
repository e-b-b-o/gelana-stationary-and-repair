-- Migration: Add cloudinary_public_id to product_images
-- Run this against an existing database that was created before Cloudinary integration.
-- Safe to run multiple times (uses IF NOT EXISTS via the column check).

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'product_images'
      AND column_name = 'cloudinary_public_id'
  ) THEN
    ALTER TABLE product_images
      ADD COLUMN cloudinary_public_id TEXT;
  END IF;
END
$$;
