
import Replicate from "replicate";
import dotenv from "dotenv";

dotenv.config();

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export const cartoonizeImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "image is required" });
    }

    const buffer = req.file.buffer;
    const base64 = buffer.toString("base64");
    const imageDataUri = `data:${req.file.mimetype};base64,${base64}`;

    const output = await replicate.run(
      "catacolabs/cartoonify:f109015d60170dfb20460f17da8cb863155823c85ece1115e1e9e4ec7ef51d3b",
      {
        input: {
          prompt: "Make a high-quality, soft cartoon version of the person. Keep skin tones, facial features, lighting, and background as close to the original as possible. Avoid over-smoothing or exaggeration. Maintain natural colors and proportions.",
          image: imageDataUri,
        },
      }
    );

    let cartoonUrl = "";

   
    if (Array.isArray(output) && output.length > 0 && typeof output[0] === "string") {
      cartoonUrl = output[0];
    }
    // CASE 2: Direct string URL
    else if (typeof output === "string" && output.startsWith("http")) {
      cartoonUrl = output;
    }
    // CASE 3: ReadableStream (new behavior - image binary)
    else if (output && typeof output === "object" && output.pipeTo) {
      console.log("Detected ReadableStream from Replicate");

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
    }
    // CASE 4: Fallback error
    else {
      console.error("Unsupported output format:", output);
      return res.status(500).json({
        error: "Unsupported output from Replicate",
        raw: output,
      });
    }

    // Validate final URL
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