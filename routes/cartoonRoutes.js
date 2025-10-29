import express from "express";
import { cartoonizeImage } from "../controllers/cartoon.js";

const router = express.Router();

router.post("/cartoonize", cartoonizeImage);

export default router;