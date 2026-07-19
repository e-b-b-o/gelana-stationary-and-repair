import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";
import google from "googlethis";
import pkg from "pg";
const { Pool } = pkg;
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function syncImages() {
  console.log("Starting image synchronization...");
  try {
    const { rows: products } = await pool.query("SELECT id, name, thumbnail_url FROM products ORDER BY id ASC");
    
    for (const product of products) {
      console.log(`\nProcessing: ${product.name}`);
      
      // Check if it already has a non-unsplash/non-placeholder image
      if (product.thumbnail_url && product.thumbnail_url.includes("cloudinary.com")) {
        console.log(`  Already has Cloudinary image: ${product.thumbnail_url}`);
        continue;
      }

      console.log(`  Searching Google Images for: "${product.name} product shot"`);
      let imageUrlToUpload = null;

      try {
        const images = await google.image(`${product.name} product shot isolated background`, { safe: false });
        if (images && images.length > 0) {
          imageUrlToUpload = images[0].url;
          // Filter out some problematic URLs if needed
          const validImages = images.filter(img => !img.url.includes("x-raw-image") && !img.url.includes("base64"));
          if (validImages.length > 0) {
            imageUrlToUpload = validImages[0].url;
          }
          console.log(`  Found image URL: ${imageUrlToUpload}`);
        }
      } catch (err) {
        console.log(`  Search failed: ${err.message}`);
      }

      if (!imageUrlToUpload) {
        console.log("  No image found. Skipping.");
        continue;
      }

      console.log("  Uploading to Cloudinary...");
      try {
        const uploadRes = await cloudinary.uploader.upload(imageUrlToUpload, {
          folder: "gelana_products",
          public_id: `product_${product.id}_${Date.now()}`
        });

        const cloudUrl = uploadRes.secure_url;
        const publicId = uploadRes.public_id;

        console.log(`  Upload successful: ${cloudUrl}`);

        // Update product table
        await pool.query("UPDATE products SET thumbnail_url = $1 WHERE id = $2", [cloudUrl, product.id]);
        
        // Insert or update product_images table
        const { rowCount } = await pool.query("SELECT 1 FROM product_images WHERE product_id = $1", [product.id]);
        if (rowCount > 0) {
           await pool.query("UPDATE product_images SET image_url = $1, cloudinary_public_id = $2 WHERE product_id = $3", [cloudUrl, publicId, product.id]);
        } else {
           await pool.query("INSERT INTO product_images (product_id, image_url, cloudinary_public_id, alt_text, display_order) VALUES ($1, $2, $3, $4, $5)", [product.id, cloudUrl, publicId, product.name, 0]);
        }
        
        console.log("  Database updated successfully.");
      } catch (err) {
        console.log(`  Cloudinary Upload Failed: ${err.message}`);
      }
      
      // Delay to avoid hitting rate limits
      await delay(2000);
    }
    
    console.log("\nImage synchronization complete!");
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await pool.end();
  }
}

syncImages();
