/**
 * Notes Routes
 * Handles notes upload and processing
 * Extensible for: PDF parsing with pdfparse, document management, sharing notes
 */

const express = require('express');
const multer = require('multer');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage(); // Store in memory for now
const upload = multer({
  storage,
  // no size limit - rely on production infrastructure or additional checks
  // limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['text/plain', 'application/pdf', 'text/markdown', 'application/octet-stream'];
    const ext = (file.originalname || '').toLowerCase();
    if (
      allowedMimes.includes(file.mimetype) ||
      ext.endsWith('.txt') ||
      ext.endsWith('.md') ||
      ext.endsWith('.pdf')
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only .txt, .pdf, and .md files are allowed'));
    }
  },
});

/**
 * POST /api/notes/upload
 * Upload notes file (text or PDF)
 * Returns the extracted text content
 */
router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file provided' });
    }

    let notesText = '';

    // Extract text based on file type
    if (req.file.mimetype === 'text/plain' || req.file.mimetype === 'text/markdown') {
      notesText = req.file.buffer.toString('utf-8');
    } else if (req.file.mimetype === 'application/pdf') {
      // TODO: Integrate PDF.js or pdfparse for PDF text extraction
      // For now, return placeholder message
      return res.status(400).json({ message: 'PDF parsing - install pdfparse library' });
    }

    // no minimum length enforced – accept as many words/characters as possible
    // (previously required min 50 characters)

    res.json({
      message: 'Notes uploaded successfully',
      content: notesText,
      fileName: req.file.originalname,
      fileSize: req.file.size,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
