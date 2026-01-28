import multer from 'multer'
import fs from 'fs'
import path from 'path'

// Ensure uploads/reports directory exists
const uploadsRoot = path.join(process.cwd(), 'uploads')
const reportsDir = path.join(uploadsRoot, 'reports')
if (!fs.existsSync(uploadsRoot)) {
  fs.mkdirSync(uploadsRoot)
}
if (!fs.existsSync(reportsDir)) {
  fs.mkdirSync(reportsDir)
}

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, reportsDir)
  },
  filename: function (_req, file, cb) {
    const timestamp = Date.now()
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
    cb(null, `${timestamp}-${safeName}`)
  },
})

const fileFilter = (_req, file, cb) => {
  // Accept common image mime-types
  const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
  if (allowed.includes(file.mimetype)) cb(null, true)
  else cb(new Error('Only PNG, JPG, and WEBP images are allowed'))
}

export const uploadReportImage = multer({ storage, fileFilter }).single('image')
