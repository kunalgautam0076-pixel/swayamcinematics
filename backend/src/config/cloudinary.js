import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const uploadBufferToCloudinary = (buffer, folder = 'swayam-cinematic/portfolio') =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto:best', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    const readable = new streamifier.PassThrough();
    readable.end(buffer);
    readable.pipe(uploadStream);
  });

export const uploadVideoToCloudinary = (buffer, folder = 'swayam-cinematic/reels') =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'video',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    const readable = new streamifier.PassThrough();
    readable.end(buffer);
    readable.pipe(uploadStream);
  });

export const buildVideoThumbnailUrl = (publicId) =>
  cloudinary.url(publicId, {
    resource_type: 'video',
    secure: true,
    transformation: [
      { start_offset: 1, width: 900, height: 1600, crop: 'fill', gravity: 'auto', quality: 'auto:good', fetch_format: 'jpg' },
    ],
  });

export const buildWatermarkedUrl = (publicId) => {
  const watermarkId = process.env.CLOUDINARY_WATERMARK_PUBLIC_ID;
  const overlays = watermarkId
    ? [
        {
          overlay: watermarkId,
          width: 300,
          opacity: 35,
          gravity: 'center',
          flags: 'tiled',
        },
      ]
    : [
        {
          overlay: {
            font_family: 'Arial',
            font_size: 42,
            font_weight: 'bold',
            text: 'SWAYAM CINEMATIC PROOF',
          },
          color: '#FFFFFF',
          opacity: 35,
          angle: -25,
          gravity: 'center',
        },
      ];

  return cloudinary.url(publicId, {
    secure: true,
    transformation: [
      { width: 1400, crop: 'limit', quality: 'auto:good', fetch_format: 'auto' },
      ...overlays,
    ],
  });
};

export const buildThumbnailUrl = (publicId) =>
  cloudinary.url(publicId, {
    secure: true,
    transformation: [{ width: 600, crop: 'limit', quality: 'auto:eco', fetch_format: 'auto' }],
  });

export const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};

export default cloudinary;