const mongoose = require('mongoose');

const lessonProgressSchema = new mongoose.Schema({
  lessonId: { type: mongoose.Schema.Types.ObjectId, required: true },
  completed: { type: Boolean, default: false },
  completedAt: Date,
  watchedSeconds: { type: Number, default: 0 },
});

const enrollmentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    lessonsProgress: [lessonProgressSchema],
    completedAt: Date,
    certificateIssued: { type: Boolean, default: false },
    lastAccessedAt: Date,
    status: { type: String, enum: ['active', 'completed', 'refunded'], default: 'active' },
  },
  { timestamps: true }
);

enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
