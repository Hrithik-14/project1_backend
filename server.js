// backend/server.js
// import express from "express";
// import dotenv from "dotenv";
// import cors from "cors";
// import path from "path";
// import { fileURLToPath } from "url";
// import multer from "multer";

// import cartoonizeRoute from "./routes/cartoonRoutes.js";

// dotenv.config();

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const app = express();
// app.use(cors());
// app.use(express.json());

// // ---------- Multer storage ----------
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     const uploadPath = path.join(__dirname, "uploads");
//     cb(null, uploadPath);
//   },
//   filename: (req, file, cb) => {
//     const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
//     cb(null, `${unique}${path.extname(file.originalname)}`);
//   },
// });
// const upload = multer({ storage });

// // ---------- Static folder ----------
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// // ---------- Upload route ----------
// app.post("/api/upload", upload.single("image"), (req, res) => {
//   if (!req.file) return res.status(400).json({ error: "No file uploaded" });

//   const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
//   res.json({ imageUrl });
// });

// // ---------- Cartoonize route ----------
// app.use("/api", cartoonizeRoute); // <-- /api/cartoonize

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Server → http://localhost:${PORT}`));

// import express from "express";
// import dotenv from "dotenv";
// import cors from "cors";
// import path from "path";
// import { connectDB } from "./config/db.js";
// import uploadRoutes from "./routes/uploadRouter.js";
// import cartoonizeRoute from "./routes/cartoonRoutes.js";

// dotenv.config();

// const app = express();

// // ✅ Middleware setup
// app.use(cors());
// app.use(express.json({ limit: "10mb" })); // ✅ add limit to handle base64 images
// app.use(express.urlencoded({ extended: true, limit: "10mb" })); // ✅ ensures form submissions work too

// // ✅ Connect database
// connectDB();

// // ✅ Static file serving
// app.use("/uploads", express.static(path.join(process.cwd(), "backend", "uploads")));

// // ✅ Routes
// app.use("/api/cartoonize", cartoonizeRoute); // 👈 make sure your frontend calls /api/cartoonize
// app.use("/api/upload", uploadRoutes);

// app.get("/", (req, res) => res.send("Image Upload API running..."));


// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));


// Updated backend/server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";

import cartoonizeRoute from "./routes/cartoonRoutes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// ---------- Multer storages ----------
const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "uploads");
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});
const uploadDisk = multer({ storage: diskStorage });

const memoryStorage = multer.memoryStorage();
const uploadMemory = multer({ storage: memoryStorage });

// ---------- Static folder ----------
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ---------- Upload route ----------
app.post("/api/upload", uploadDisk.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
  res.json({ imageUrl });
});

// ---------- Cartoonize route ----------
app.use("/api", uploadMemory.single("image"), cartoonizeRoute); // Apply uploadMemory middleware here

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server → http://localhost:${PORT}`));