import express from "express";
import { upload } from "../config/multerConfig.js"; 
import { uploadImage } from "../controllers/uploadController.js";
import { transformImage } from "../controllers/transformController.js";

const router = express.Router();


router.post("/", upload.single("image"), uploadImage);
router.post('/transform', upload.single('image'), transformImage)

export default router;
