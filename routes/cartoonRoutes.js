

import express from "express";
import multer from "multer";
import { cartoonizeImage } from "../controllers/cartoon.js";

const router = express.Router();


const upload = multer({ storage: multer.memoryStorage() });

router.post("/cartoonize", upload.single("image"), cartoonizeImage);

export default router;

