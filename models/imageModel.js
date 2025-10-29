import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    url: { type: String, required: true },
    size: { type: Number },
    mimetype: { type: String },
  },
  { timestamps: true }
);

export const Image = mongoose.model("Image", imageSchema);
