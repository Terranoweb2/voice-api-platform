import { Router } from "express";
import { requireApiKey } from "../../middlewares/requireApiKey";
import { rateLimit } from "../../middlewares/rateLimit";
import multer from "multer";
import FormData from "form-data";
import fetch from "node-fetch";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// Save cloned voice
router.post(
  "/clone/save",
  requireApiKey,
  rateLimit,
  upload.single("audio"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Missing audio file" });
      }

      const { voice_name, language = "fr" } = req.body;

      if (!voice_name) {
        return res.status(400).json({ error: "Missing voice_name parameter" });
      }

      console.log(`Saving cloned voice: name=${voice_name}, language=${language}`);

      // Create FormData for Coqui
      const formData = new FormData();
      formData.append("audio", req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype,
      });
      formData.append("voice_name", voice_name);
      formData.append("language", language);

      // Call Coqui save endpoint
      const coquiUrl = process.env.COQUI_URL || "http://coqui:5002";
      console.log(`Calling Coqui at ${coquiUrl}/voices/clone/save`);

      const response = await fetch(`${coquiUrl}/voices/clone/save`, {
        method: "POST",
        body: formData,
        headers: formData.getHeaders(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Coqui server error: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log("Voice saved successfully:", result);

      res.json(result);
    } catch (error: any) {
      console.error("Save voice error:", error.message);
      res.status(500).json({
        error: "Failed to save voice",
        details: error.message
      });
    }
  }
);

// List cloned voices
router.get(
  "/clone/list",
  requireApiKey,
  rateLimit,
  async (req, res) => {
    try {
      const coquiUrl = process.env.COQUI_URL || "http://coqui:5002";
      console.log(`Calling Coqui at ${coquiUrl}/voices/clone/list`);

      const response = await fetch(`${coquiUrl}/voices/clone/list`);

      if (!response.ok) {
        throw new Error(`Coqui server error: ${response.status}`);
      }

      const result = await response.json();
      res.json(result);
    } catch (error: any) {
      console.error("List voices error:", error.message);
      res.status(500).json({
        error: "Failed to list voices",
        details: error.message
      });
    }
  }
);

export default router;
