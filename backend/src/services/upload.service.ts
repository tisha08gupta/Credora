import multer from 'multer';
import path from 'path';
import cloudinary from '../config/cloudinary.js';

// Configure multer for memory storage
const storage = multer.memoryStorage();

// File filter
const fileFilter = (req: any, file: Express.Multer.File, cb: any) => {
  // Allowed file types
  const allowedTypes = /jpeg|jpg|png|pdf|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only images (JPEG, PNG, GIF) and PDF files are allowed'));
  }
};

// Multer instance
export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  },
  fileFilter,
});

/**
 * Upload buffer to Cloudinary
 */
export const uploadToCloudinary = async (
  buffer: Buffer,
  folder: string = 'credora',
  resourceType: 'image' | 'raw' = 'image'
): Promise<{ url: string; publicId: string }> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        transformation: resourceType === 'image' ? [
          { width: 1000, height: 1000, crop: 'limit' },
          { quality: 'auto' },
        ] : undefined,
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else if (result) {
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        } else {
          reject(new Error('Upload failed'));
        }
      }
    );

    uploadStream.end(buffer);
  });
};

/**
 * Delete file from Cloudinary
 */
export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  await cloudinary.uploader.destroy(publicId);
};

/**
 * Upload multiple files to Cloudinary
 */
export const uploadMultiple = async (
  files: Express.Multer.File[],
  folder: string = 'credora'
): Promise<Array<{ url: string; publicId: string }>> => {
  const uploadPromises = files.map((file) => 
    uploadToCloudinary(file.buffer, folder, file.mimetype.startsWith('image') ? 'image' : 'raw')
  );
  return Promise.all(uploadPromises);
};

export default {
  upload,
  uploadToCloudinary,
  deleteFromCloudinary,
  uploadMultiple,
};
