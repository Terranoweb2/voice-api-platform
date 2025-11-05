import { Router } from 'express';
import multer from 'multer';
import { transcribeAudio } from '../../services/whisper';
import { requireApiKey } from '../../middlewares/requireApiKey';
import { rateLimit } from '../../middlewares/rateLimit';
import { enforceQuota } from '../../middlewares/enforceQuota';
import { createMeteringMiddleware } from '../../middlewares/metering';
import { env } from '../../config/env';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.MAX_UPLOAD_MB * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('audio/')) {
      cb(new Error('Only audio files allowed'));
      return;
    }
    cb(null, true);
  },
});

router.post(
  '/',
  requireApiKey,
  rateLimit,
  enforceQuota,
  createMeteringMiddleware('stt'),
  upload.single('audio'),
  async (req: any, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'Audio file required' });
        return;
      }

      const result = await transcribeAudio(req.file.buffer, req.file.originalname);

      res.json({ text: result.text });
    } catch (error: any) {
      console.error('STT error:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

export default router;
