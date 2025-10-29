import { Image } from "../models/imageModel.js";



export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const { filename, size, mimetype } = req.file;
    const url = `/uploads/${filename}`;

    const image = await Image.create({ filename, url, size, mimetype });

    res.status(201).json({
      message: "Image uploaded successfully",
      image,
    });
  } catch (error) {
    console.error("Upload Error:", error);
    res.status(500).json({ message: "Server error", error });
  }
};
