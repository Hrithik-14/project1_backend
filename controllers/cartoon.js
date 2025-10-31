import Replicate from "replicate";
import dotenv from "dotenv";

dotenv.config();

export const cartoonizeImage = async (req, res) => {
  try {
    const token = process.env.REPLICATE_API_TOKEN;
    if (!token) {
      
      return res
        .status(500)
        .json({ error: "REPLICATE_API_TOKEN missing in .env" });
    }

    const replicate = new Replicate({ auth: token });

    if (!req.file) {
      return res.status(400).json({ error: "image is required" });
    }

    const buffer = req.file.buffer;
    const base64 = buffer.toString("base64");
    const imageDataUri = `data:${req.file.mimetype};base64,${base64}`;

    const finalPrompt =
      req.body?.prompt ||
      "Transform the exact person in this image into a vibrant 2D cartoon portrait. " +
        "Preserve every facial feature, expression, hair, skin tone, and body proportions. " +
        "Use bold colors, clean outlines, soft shading, and a Pixar-style look. " +
        "Remove the original background completely and output the subject on a fully transparent background. " +
        "PNG format with transparency preserved.";

    const output = await replicate.run("google/nano-banana", {
      input: {
        prompt: finalPrompt,
        image_input: [imageDataUri],
        aspect_ratio: "match_input_image",
        strength: 0.65,
        output_format: "jpg",
      },
    });

    console.log("Raw Replicate output:", output);

    let cartoonUrl = "";

    if (Array.isArray(output) && output.length > 0 && typeof output[0] === "string") {
      cartoonUrl = output[0];
    } else if (typeof output === "string" && output.startsWith("http")) {
      cartoonUrl = output;
    } else if (output && typeof output === "object" && output.getReader) {
      console.log("Detected ReadableStream – converting to data-uri");

      const reader = output.getReader();
      const chunks = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
      }

      const blob = new Blob(chunks, { type: "image/png" });
      const arrayBuffer = await blob.arrayBuffer();
      const base64String = Buffer.from(arrayBuffer).toString("base64");
      cartoonUrl = `data:image/png;base64,${base64String}`;
    } else {
      console.error("Unsupported output format:", output);
      return res.status(500).json({
        error: "Unsupported output from Replicate",
        raw: output,
      });
    }

    if (!cartoonUrl.startsWith("http") && !cartoonUrl.startsWith("data:")) {
      throw new Error("Invalid final URL format");
    }

    console.log("Final cartoon URL sent to frontend");
    res.json({ cartoonUrl });
  } catch (error) {
    console.error("Cartoonize Error:", error);
    res.status(500).json({
      error: "Cartoonize failed",
      details: error.message,
    });
  }
};