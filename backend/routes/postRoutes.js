import { Router } from 'express';
import multer from 'multer';
import Post from '../models/Post.js';
import { protect } from '../middleware/auth.js';
import { configureCloudinary, isCloudinaryConfigured, uploadImage, deleteImage } from '../utils/cloudinary.js';

const router = Router();
const maxBytes = (Number(process.env.MAX_FILE_SIZE_MB) || 5) * 1024 * 1024;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxBytes },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Only image files are allowed.'));
    cb(null, true);
  }
});

function serializePost(post) {
  const p = post.toObject ? post.toObject() : post;
  return {
    ...p,
    likesCount: p.likes?.length || 0,
    commentsCount: p.comments?.length || 0
  };
}

// Public feed; page/limit are bounded to keep queries efficient.
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const [posts, total] = await Promise.all([
      Post.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Post.countDocuments()
    ]);
    res.json({
      posts: posts.map(serializePost),
      pagination: { page, limit, total, pages: Math.ceil(total / limit), hasMore: page * limit < total }
    });
  } catch (error) { next(error); }
});

router.post('/', protect, upload.single('image'), async (req, res, next) => {
  let uploaded = null;
  try {
    const text = String(req.body.text || '').trim();
    if (text.length > 2000) return res.status(400).json({ message: 'Post text cannot exceed 2,000 characters.' });
    if (!text && !req.file) return res.status(400).json({ message: 'Add some text or choose an image to post.' });
    if (req.file) {
      if (!isCloudinaryConfigured()) return res.status(503).json({ message: 'Image uploads are not configured. Add Cloudinary credentials to backend/.env.' });
      configureCloudinary();
      uploaded = await uploadImage(req.file.buffer);
    }
    const post = await Post.create({
      author: req.user._id, username: req.user.name, userAvatar: req.user.avatar || '',
      text, imageUrl: uploaded?.secure_url || '', imagePublicId: uploaded?.public_id || ''
    });
    res.status(201).json({ post: serializePost(post) });
  } catch (error) {
    if (uploaded?.public_id) await deleteImage(uploaded.public_id);
    next(error);
  }
});

router.post('/:id/like', protect, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    const existing = post.likes.findIndex(like => String(like.user) === String(req.user._id));
    const liked = existing === -1;
    if (liked) post.likes.push({ user: req.user._id, username: req.user.name });
    else post.likes.splice(existing, 1);
    await post.save();
    res.json({ liked, likes: post.likes, likesCount: post.likes.length });
  } catch (error) { next(error); }
});

router.post('/:id/comments', protect, async (req, res, next) => {
  try {
    const text = String(req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Comment cannot be empty.' });
    if (text.length > 500) return res.status(400).json({ message: 'Comment cannot exceed 500 characters.' });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    post.comments.push({ user: req.user._id, username: req.user.name, text });
    await post.save();
    res.status(201).json({ comment: post.comments[post.comments.length - 1], commentsCount: post.comments.length });
  } catch (error) { next(error); }
});

export default router;
