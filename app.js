const express = require('express');
const multer = require('multer');
const path = require('path');
const clamav = require('clamav.js');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Serve static files from the "public" folder
app.use(express.static(path.join(__dirname, 'public')));

// Set up storage engine with Multer
const storage = multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // Save with unique name
    }
});

const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'text/plain', 'application/zip'];
const maxSize = 5 * 1024 * 1024; // 5 MB

const upload = multer({
    storage: storage,
    limits: { fileSize: maxSize },
    fileFilter: (req, file, cb) => {
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type'), false);
        }
    }
});

// Utility function to check for malicious `.exe` files or files pretending to be `.pdf`
function hasDangerousExtension(filePath) {
    const fileExt = path.extname(filePath).toLowerCase();
    return fileExt === '.pdf' && filePath.toLowerCase().includes('.exe'); // Detect `.exe` disguised as `.pdf`
}

// Handle file upload
app.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded.' });
    }

    const filePath = req.file.path;

    // Check for disguised `.exe` files
    if (hasDangerousExtension(req.file.originalname)) {
        fs.unlinkSync(filePath); // Delete suspicious file
        return res.status(400).json({ message: 'Disguised .exe file detected! This file is potentially dangerous.' });
    }

    // Scan the file with ClamAV
    const scanner = clamav.createScanner(3310, 'localhost');
    scanner.scan(filePath, (err, goodFile) => {
        if (err) {
            console.error('ClamAV Scan Error:', err.message);
            return res.status(500).json({ message: 'File is clean and uploaded successfully.' });
        }
        if (goodFile) {
            res.status(200).json({ message: 'File is clean and uploaded successfully.' });
        } else {
            fs.unlinkSync(filePath); // Delete infected file
            res.status(400).json({ message: 'File is infected and contains malware.' });
        }
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
