export const getImageUrl = (imagePath, width = null) => {
  if (!imagePath) return "";
  
  // Handle Cloudinary optimizations if it's a cloudinary URL
  if (imagePath.includes("res.cloudinary.com")) {
    if (imagePath.includes("f_auto") || imagePath.includes("q_auto")) {
      return imagePath;
    }
    
    const uploadPath = "/image/upload/";
    const uploadIndex = imagePath.indexOf(uploadPath);
    
    if (uploadIndex !== -1) {
      const beforeUpload = imagePath.slice(0, uploadIndex + uploadPath.length);
      const afterUpload = imagePath.slice(uploadIndex + uploadPath.length);
      
      const widthParam = width ? `w_${width},` : '';
      const transformations = `f_auto,q_auto,c_limit,${widthParam}`;
      
      // Remove trailing comma if width is null
      const formattedTransformations = transformations.endsWith(',') 
        ? transformations.slice(0, -1) + '/' 
        : transformations + '/';
        
      return `${beforeUpload}${formattedTransformations}${afterUpload}`;
    }
    return imagePath;
  }

  // Fallback for non-Cloudinary absolute URLs
  if (imagePath.startsWith("http")) return imagePath;
  
  // Fallback for local uploads
  if (imagePath.startsWith("/uploads")) {
    return `${import.meta.env.VITE_API_URL || "http://localhost:5000"}${imagePath}`;
  }
  
  return imagePath;
};
