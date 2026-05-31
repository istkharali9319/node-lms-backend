const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  price: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    totalAmount: { type: Number, required: true },
    couponCode: String,
    discountAmount: { type: Number, default: 0 },
    finalAmount: { type: Number, required: true },
    currency: { type: String, default: 'usd' },
    paymentMethod: { type: String, enum: ['stripe', 'free'], default: 'stripe' },
    paymentIntentId: String,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    receiptUrl: String,
    refundedAt: Date,
    refundReason: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
