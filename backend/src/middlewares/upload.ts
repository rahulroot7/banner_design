import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadsBaseDir = path.resolve('uploads');

// Ensure base and module folders exist
const moduleDirs = ['products', 'templates', 'orders', 'gallery', 'general'];
moduleDirs.forEach((mod) => {
  const dir = path.join(uploadsBaseDir, mod);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    let moduleFolder = 'general';
    if (req.params?.module) {
      moduleFolder = String(req.params.module);
    } else if (req.query?.module) {
      moduleFolder = String(req.query.module);
    } else if (req.query?.folder) {
      moduleFolder = String(req.query.folder);
    } else if ((req as any).body?.folder) {
      moduleFolder = String((req as any).body.folder);
    }

    // Sanitize moduleFolder
    moduleFolder = moduleFolder.replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase() || 'general';

    const targetDir = path.resolve('uploads', moduleFolder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    cb(null, targetDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${baseName}-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'image/svg+xml'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, JPEG, PNG, WebP, and SVG banner images are allowed.'));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50 MB max
  }
});
