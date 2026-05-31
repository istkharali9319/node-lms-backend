const mongoose = require('mongoose');
const { v4: uuidv4 } = require('crypto');

const certificateSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    enrollment: { type: mongoose.Schema.Types.ObjectId, ref: 'Enrollment', required: true },
    certificateId: { type: String, unique: true },
    issuedAt: { type: Date, default: Date.now },
    pdfUrl: String,
  },
  { timestamps: true }
);

certificateSchema.pre('save', function (next) {
  if (!this.certificateId) {
    this.certificateId = 'LS-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Certificate', certificateSchema);
