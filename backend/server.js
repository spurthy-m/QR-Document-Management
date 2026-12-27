
const express = require('express')
const cors = require('cors')
const multer = require('multer')
const mongoose = require('mongoose')
const path = require('path')
const fs = require('fs')
require('dotenv').config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())

// Create uploads folder if it does not exist
const uploadFolder = path.join(__dirname, 'uploads')
fs.mkdirSync(uploadFolder, { recursive: true })

// Serve uploaded documents
app.use('/uploads', express.static(uploadFolder))

// Configure file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadFolder)
  },

  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname
    cb(null, uniqueName)
  },
})

const upload = multer({ storage })

// Test backend
app.get('/', (req, res) => {
  res.send('QR Document Management Backend is running!')
})

// Upload document
app.post('/upload', upload.single('document'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      message: 'Please select a document.',
    })
  }

  res.status(201).json({
    message: 'Document uploaded successfully!',
    fileName: req.file.filename,
    originalName: req.file.originalname,
    fileUrl: `http://localhost:${PORT}/uploads/${encodeURIComponent(req.file.filename)}`,
  })
})

// Connect to MongoDB
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI)

    console.log('MongoDB connected successfully!')

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running at http://localhost:${PORT}`)
      console.log('Network access enabled!')
    })
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
  }
}

startServer()
