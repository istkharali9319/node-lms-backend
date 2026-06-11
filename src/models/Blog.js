const mongoose = require('mongoose');
const slugify = require('slugify');

const blogSchema = new mongoose.Schema(
  {
    title:      { type: String, required: true, trim: true, maxlength: 200 },
    slug:       { type: String, unique: true, sparse: true },
    excerpt:    { type: String, trim: true, maxlength: 400 },
    content:    { type: String, default: '' },
    coverImage: { type: String, default: '' },
    author:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    authorName: { type: String, default: 'Admin' },
    category:   { type: String, default: 'General' },
    tags:       [String],
    status:     { type: String, enum: ['draft', 'published'], default: 'draft' },
    views:      { type: Number, default: 0 },
    readTime:   { type: Number, default: 3 },
    featured:   { type: Boolean, default: false },
  },
  { timestamps: true }
);

blogSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true }) + '-' + Date.now();
  }
  if (this.content) {
    const words = this.content.trim().split(/\s+/).length;
    this.readTime = Math.max(1, Math.ceil(words / 200));
  }
  next();
});

module.exports = mongoose.model('Blog', blogSchema);
