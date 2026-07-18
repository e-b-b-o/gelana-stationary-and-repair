import fs from "fs";
import path from "path";
import { v2 as cloudinary } from "cloudinary";
import pg from "pg";
import "dotenv/config";

// Ensure environment variables are loaded
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.DATABASE_URL) {
  console.error("Missing required environment variables. Ensure CLOUDINARY_CLOUD_NAME and DATABASE_URL are set in your .env file.");
  process.exit(1);
}

// 1. Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// 2. Configure Database Connection
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Typically needed for cloud databases like Neon from localhost
});

async function uploadToCloudinary(filePath, originalName) {
  try {
    const publicId = `${Date.now()}-${originalName.replace(/\.[^.]+$/, "").replace(/\s+/g, "-")}`;
    const result = await cloudinary.uploader.upload(filePath, {
      folder: "gelana/products",
      public_id: publicId,
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    console.error(`❌ Error uploading ${filePath}:`, error.message);
    return null;
  }
}

async function runMigration() {
  console.log("🚀 Starting Image Migration to Cloudinary...");
  
  const uploadsDir = path.join(process.cwd(), "uploads", "products");
  if (!fs.existsSync(uploadsDir)) {
    console.error(`❌ Uploads directory not found at: ${uploadsDir}`);
    process.exit(1);
  }

  const files = fs.readdirSync(uploadsDir).filter(f => f !== ".gitkeep");
  if (files.length === 0) {
    console.log("No images found in the uploads directory. Exiting.");
    process.exit(0);
  }

  console.log(`📦 Found ${files.length} local images. Uploading to Cloudinary...`);
  
  const urlMap = {}; // Maps the old local DB path -> new Cloudinary data

  // 3. Upload files to Cloudinary
  for (const file of files) {
    const filePath = path.join(uploadsDir, file);
    const oldDbPath = `/uploads/products/${file}`;
    
    process.stdout.write(`Uploading ${file}... `);
    const cloudinaryData = await uploadToCloudinary(filePath, file);
    
    if (cloudinaryData) {
      urlMap[oldDbPath] = cloudinaryData;
      console.log(`✅ Success`);
    } else {
      console.log(`❌ Failed`);
    }
  }

  console.log("\n🔄 Uploads complete. Updating database records...");

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 4. Update the products table (thumbnail_url)
    const products = await client.query("SELECT id, thumbnail_url FROM products WHERE thumbnail_url LIKE '/uploads/%'");
    let updatedProducts = 0;
    
    for (const p of products.rows) {
      if (urlMap[p.thumbnail_url]) {
        await client.query("UPDATE products SET thumbnail_url = $1 WHERE id = $2", [
          urlMap[p.thumbnail_url].url,
          p.id
        ]);
        updatedProducts++;
      }
    }
    console.log(`Updated ${updatedProducts} product thumbnails.`);

    // 5. Update the product_images table (image_url and cloudinary_public_id)
    const images = await client.query("SELECT id, image_url FROM product_images WHERE image_url LIKE '/uploads/%'");
    let updatedGalleryImages = 0;

    for (const img of images.rows) {
      if (urlMap[img.image_url]) {
        await client.query("UPDATE product_images SET image_url = $1, cloudinary_public_id = $2 WHERE id = $3", [
          urlMap[img.image_url].url,
          urlMap[img.image_url].publicId,
          img.id
        ]);
        updatedGalleryImages++;
      }
    }
    console.log(`Updated ${updatedGalleryImages} gallery images.`);

    await client.query("COMMIT");
    console.log("\n🎉 Database updated successfully! Migration complete.");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("❌ Database update failed. Rolled back changes.", error);
  } finally {
    client.release();
    pool.end();
  }
}

runMigration();
