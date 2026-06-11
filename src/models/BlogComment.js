const mongoose = require('mongoose');
const { Schema } = mongoose;

const replySchema = new Schema({
  author:       { type: Schema.Types.ObjectId, ref: 'User' },
  authorName:   { type: String, default: 'Anonymous' },
  authorAvatar: { type: String, default: '' },
  content:      { type: String, required: true, trim: true, maxlength: 1000 },
  likes:        [{ type: Schema.Types.ObjectId, ref: 'User' }],
  createdAt:    { type: Date, default: Date.now },
});

const commentSchema = new Schema(
  {
    blog:         { type: Schema.Types.ObjectId, ref: 'Blog', required: true, index: true },
    author:       { type: Schema.Types.ObjectId, ref: 'User' },
    authorName:   { type: String, default: 'Anonymous' },
    authorAvatar: { type: String, default: '' },
    content:      { type: String, required: true, trim: true, maxlength: 2000 },
    likes:        [{ type: Schema.Types.ObjectId, ref: 'User' }],
    replies:      [replySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('BlogComment', commentSchema);
