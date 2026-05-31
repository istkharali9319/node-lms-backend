const mongoose = require('mongoose');
const slugify = require('slugify');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  videoUrl: String,
  videoDuration: Number,
  order: { type: Number, required: true },
  isFree: { type: Boolean, default: false },
  resources: [{ name: String, url: String }],
});

const sectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  order: { type: Number, required: true },
  lessons: [lessonSchema],
});

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, unique: true },
    subtitle: { type: String, maxlength: 300 },
    description: { type: String, required: true },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    tags: [String],
    thumbnail: { type: String, default: '' },
    previewVideo: String,
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced', 'all'], default: 'all' },
    language: { type: String, default: 'English' },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    isFree: { type: Boolean, default: false },
    sections: [sectionSchema],
    requirements: [String],
    learningOutcomes: [String],
    targetAudience: [String],
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
    badge: { type: String, enum: ['bestseller', 'new', 'hot', 'updated', ''] },
    enrollmentCount: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    totalDuration: { type: Number, default: 0 },
    totalLessons: { type: Number, default: 0 },
    certificate: { type: Boolean, default: true },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

courseSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true }) + '-' + Date.now();
  }
  if (this.price === 0) this.isFree = true;
  next();
});

courseSchema.index({ title: 'text', description: 'text', tags: 'text' });
courseSchema.index({ category: 1, status: 1 });
courseSchema.index({ instructor: 1 });

module.exports = mongoose.model('Course', courseSchema);
