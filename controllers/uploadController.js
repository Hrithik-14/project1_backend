import { Image } from "../models/imageModel.js";
import path from "path";
import { v4 as uuidv4 } from "uuid"; 


const MAX_SIZE = 5 * 1024 * 1024; 
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png"];

export const uploadImage = async (req, res) => {
  try {
    
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
        tip: "Please select an image using the file picker or drag-and-drop.",
      });
    }

    const { originalname, mimetype, size, buffer } = req.file;

    // 2. Validate file type
    if (!ALLOWED_TYPES.includes(mimetype)) {
      return res.status(400).json({
        message: "Invalid file type",
        details: `Only JPG and PNG images are allowed. Received: ${mimetype}`,
        allowed: ["image/jpeg", "image/jpg", "image/png"],
      });
    }

    
    if (size > MAX_SIZE) {
      return res.status(400).json({
        message: "File too large",
        details: `Image must be less than 5MB. Your file: ${(size / (1024 * 1024)).toFixed(2)}MB`,
        maxSize: "5MB",
      });
    }

   
    const ext = path.extname(originalname).toLowerCase();
    const filename = `${uuidv4()}${ext}`;
    const url = `/uploads/${filename}`;

  
    const image = await Image.create({
      filename,
      url,
      size,
      mimetype,
      originalName: originalname,
    });

 
    res.status(201).json({
      message: "Image uploaded successfully",
      image: {
        id: image._id,
        url: image.url,
        size: image.size,
        uploadedAt: image.createdAt,
      },
    });
  } catch (error) {
    console.error("Upload Error:", error);
    res.status(500).json({
      message: "Server error during upload",
      error: error.message,
    });
  }
};