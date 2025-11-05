import { Router } from "express";
import { generateSpeech } from "../../services/coqui";
import { requireApiKey } from "../../middlewares/requireApiKey";
import { rateLimit } from "../../middlewares/rateLimit";
import { enforceQuota } from "../../middlewares/enforceQuota";
import { createMeteringMiddleware } from "../../middlewares/metering";
import { validateBody, schemas } from "../../middlewares/validation";
import multer from "multer";
import FormData from "form-data";
import fetch from "node-fetch";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// Standard TTS Route
router.post(
  "/",
  requireApiKey,
  rateLimit,
  enforceQuota,
  validateBody(schemas.tts),
  createMeteringMiddleware("tts"),
  async (req, res) => {
    try {
      const { text, voice, speed, pitch } = req.body;
      const result = await generateSpeech({ text, voice, speed, pitch });

      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("X-Audio-Duration", result.duration.toString());

      result.audio.pipe(res);
    } catch (error: any) {
      console.error("TTS error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Voice Cloning Route (XTTS v2)
router.post(
  "/clone",
  requireApiKey,
  rateLimit,
  enforceQuota,
  upload.single("audio"),
  createMeteringMiddleware("tts"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Missing audio file" });
      }

      const { text, language = "fr" } = req.body;

      if (!text) {
        return res.status(400).json({ error: "Missing text parameter" });
      }

      console.log(`Voice cloning request: text_len=${text.length}, language=${language}, file=${req.file.originalname}`);

      // Create FormData for Coqui
      const formData = new FormData();
      formData.append("audio", req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype,
      });
      formData.append("text", text);
      formData.append("language", language);

      // Call Coqui TTS clone endpoint
      const coquiUrl = process.env.COQUI_URL || "http://coqui:5002";
      console.log(`Calling Coqui at ${coquiUrl}/tts/clone`);

      const response = await fetch(`${coquiUrl}/tts/clone`, {
        method: "POST",
        body: formData,
        headers: formData.getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Coqui server error: ${response.status} ${response.statusText}`);
      }

      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("X-Voice-Cloning", "true");

      if (response.body) {
        response.body.pipe(res);
      } else {
        throw new Error("No response body from Coqui server");
      }

      console.log("Voice cloning successful");
    } catch (error: any) {
      console.error("Voice cloning error:", error.message);
      res.status(500).json({
        error: "Voice cloning failed",
        details: error.message
      });
    }
  }
);

export default router;
