import { Request, Response } from 'express';
import path from 'path';

export const uploadSingleFile = (req: Request, res: Response): void => {
  if (!req.file) {
    res.status(400).json({ success: false, message: 'No file uploaded.' });
    return;
  }

  const uploadsBase = path.resolve('uploads');
  const rel = path.relative(uploadsBase, req.file.destination).replace(/\\/g, '/');
  const fileUrl = rel ? `/uploads/${rel}/${req.file.filename}` : `/uploads/${req.file.filename}`;

  res.json({
    success: true,
    file: {
      name: req.file.originalname,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
      url: fileUrl
    }
  });
};

export const uploadMultipleFiles = (req: Request, res: Response): void => {
  const files = req.files as Express.Multer.File[];
  if (!files || files.length === 0) {
    res.status(400).json({ success: false, message: 'No files uploaded.' });
    return;
  }

  const uploadsBase = path.resolve('uploads');
  const uploadedList = files.map((f, i) => {
    const rel = path.relative(uploadsBase, f.destination).replace(/\\/g, '/');
    const fileUrl = rel ? `/uploads/${rel}/${f.filename}` : `/uploads/${f.filename}`;
    return {
      id: `img-${Date.now()}-${i}`,
      name: f.originalname,
      filename: f.filename,
      size: f.size,
      mimetype: f.mimetype,
      url: fileUrl
    };
  });

  res.json({
    success: true,
    count: uploadedList.length,
    files: uploadedList
  });
};
