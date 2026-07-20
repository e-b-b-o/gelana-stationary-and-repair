/**
 * Optimizes Cloudinary image URLs by injecting transformations for quality, format, and size.
 *
 * @param {string} url - The original image URL.
 * @param {number} width - The desired width (e.g., 400 for cards, 800 for details, 200 for thumbnails).
 * @returns {string} - The optimized URL, or the original URL if not a Cloudinary URL.
 */
export function getOptimizedImageUrl(url, width = 800) {
  if (!url || typeof url !== "string") return url;

  // Check if it's a Cloudinary URL
  if (!url.includes("res.cloudinary.com")) {
    return url;
  }

  // Check if it already has transformations to avoid duplicate logic
  if (url.includes("f_auto") || url.includes("q_auto")) {
    return url;
  }

  // The base path we want to inject transformations after
  const uploadPath = "/image/upload/";
  const uploadIndex = url.indexOf(uploadPath);

  if (uploadIndex === -1) {
    return url; // Unrecognized format, return as-is
  }

  // Insert transformations immediately after `/image/upload/`
  const beforeUpload = url.slice(0, uploadIndex + uploadPath.length);
  const afterUpload = url.slice(uploadIndex + uploadPath.length);
  
  // f_auto: Automatic format (WebP/AVIF depending on browser)
  // q_auto: Automatic quality (compress without visual loss)
  // c_limit: Limit size (don't upscale if original is smaller)
  // w_{width}: Resize to specified width
  const transformations = `f_auto,q_auto,c_limit,w_${width}/`;

  return `${beforeUpload}${transformations}${afterUpload}`;
}
