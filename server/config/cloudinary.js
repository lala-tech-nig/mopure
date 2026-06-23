const cloudinary = require('cloudinary').v2;

// Check if Cloudinary is configured
const isConfigured = !!(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  console.log("Cloudinary Media Uploader initialized successfully.");
} else {
  console.warn("WARNING: Cloudinary credentials not fully specified in .env. Uploads will use mock fallbacks.");
}

/**
 * Uploads a file buffer directly to Cloudinary using stream.
 * @param {Buffer} fileBuffer - The file buffer from multer.
 * @param {string} folder - Destination subfolder in Cloudinary.
 * @returns {Promise<{imageUrl: string, cloudinaryId: string}>}
 */
const uploadToCloudinary = (fileBuffer, folder = 'mopure') => {
  return new Promise((resolve, reject) => {
    if (!isConfigured) {
      // Graceful fallback for local development/demos
      console.warn("Cloudinary not configured. Returning fallback mock image.");
      return resolve({
        imageUrl: folder === 'mopure/services' 
          ? "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80"
          : "https://images.unsplash.com/photo-1621972750749-0fbb1abb7736?auto=format&fit=crop&w=500&q=80",
        cloudinaryId: "mock_image_id"
      });
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      { 
        folder,
        resource_type: 'auto'
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary stream upload error:", error);
          return reject(error);
        }
        resolve({
          imageUrl: result.secure_url,
          cloudinaryId: result.public_id
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
};

/**
 * Removes an asset from Cloudinary.
 * @param {string} cloudinaryId - The public ID of the asset.
 * @returns {Promise<any>}
 */
const removeFromCloudinary = async (cloudinaryId) => {
  if (!isConfigured || !cloudinaryId || cloudinaryId === 'mock_image_id') {
    return { result: 'not_attempted_or_mock' };
  }

  try {
    const result = await cloudinary.uploader.destroy(cloudinaryId);
    console.log(`Successfully removed asset from Cloudinary: ${cloudinaryId}`);
    return result;
  } catch (error) {
    console.error(`Failed to remove asset from Cloudinary (${cloudinaryId}):`, error.message);
    throw error;
  }
};

module.exports = {
  uploadToCloudinary,
  removeFromCloudinary,
  isConfigured
};
