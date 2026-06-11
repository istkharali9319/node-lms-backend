const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Notification = require('../models/Notification');
const { success, error } = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

exports.createPaymentIntent = asyncHandler(async (req, res) => {
  const { courseIds } = req.body;
  if (!courseIds?.length) return error(res, 'No courses provided', 400);

  const courses = await Course.find({ _id: { $in: courseIds } });
  if (courses.length !== courseIds.length) return error(res, 'One or more courses not found', 404);

  const totalAmount = courses.reduce((sum, c) => sum + (c.discountPrice ?? c.price), 0);
  const finalAmount = totalAmount;

  // Free courses — no payment needed
  if (finalAmount === 0) {
    const order = await Order.create({
      student: req.user.id,
      items: courses.map(c => ({ course: c._id, price: 0 })),
      totalAmount: 0,
      finalAmount: 0,
      paymentMethod: 'free',
      status: 'completed',
    });
    await _enroll(req.user.id, courses, order._id);
    return success(res, { free: true, orderId: order._id });
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(finalAmount * 100),
    currency: 'usd',
    automatic_payment_methods: { enabled: true },
    metadata: {
      studentId: req.user.id.toString(),
      courseIds: courseIds.join(','),
    },
  });

  const order = await Order.create({
    student: req.user.id,
    items: courses.map(c => ({ course: c._id, price: c.discountPrice ?? c.price })),
    totalAmount,
    finalAmount,
    paymentIntentId: paymentIntent.id,
    status: 'pending',
  });

  success(res, {
    clientSecret: paymentIntent.client_secret,
    orderId: order._id,
    amount: finalAmount,
    currency: 'usd',
  });
});

exports.confirmOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId).populate('items.course');
  if (!order) return error(res, 'Order not found', 404);
  if (order.student.toString() !== req.user.id) return error(res, 'Not authorized', 403);
  if (order.status === 'completed') return success(res, { order }, 'Already completed');

  const paymentIntent = await stripe.paymentIntents.retrieve(order.paymentIntentId);
  if (paymentIntent.status !== 'succeeded') return error(res, 'Payment not yet confirmed by Stripe', 400);

  order.status = 'completed';
  const charges = paymentIntent.latest_charge;
  if (charges) {
    try {
      const charge = await stripe.charges.retrieve(charges);
      order.receiptUrl = charge.receipt_url;
    } catch (_) {}
  }
  await order.save();

  const courseIds = order.items.map(i => i.course._id ?? i.course);
  await _enroll(req.user.id, courseIds.map(id => ({ _id: id })), order._id);

  await Course.updateMany({ _id: { $in: courseIds } }, { $inc: { enrollmentCount: 1 } });

  await Notification.create({
    recipient: req.user.id,
    type: 'payment',
    title: 'Payment Successful 🎉',
    message: `Your purchase of $${order.finalAmount.toFixed(2)} was successful. Happy learning!`,
    link: '/dashboard',
  });

  success(res, { order });
});

exports.getOrderHistory = asyncHandler(async (req, res) => {
  const orders = await Order.find({ student: req.user.id })
    .populate('items.course', 'title thumbnail slug')
    .sort('-createdAt');
  success(res, orders);
});

exports.stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object;
    const order = await Order.findOne({ paymentIntentId: pi.id });
    if (order && order.status !== 'completed') {
      order.status = 'completed';
      await order.save();
      const courseIds = order.items.map(i => i.course);
      await _enroll(order.student.toString(), courseIds.map(id => ({ _id: id })), order._id);
      await Course.updateMany({ _id: { $in: courseIds } }, { $inc: { enrollmentCount: 1 } });
    }
  }

  res.json({ received: true });
};

// Helper: create enrollments
async function _enroll(studentId, courses, orderId) {
  await Promise.all(
    courses.map(c =>
      Enrollment.findOneAndUpdate(
        { student: studentId, course: c._id },
        { student: studentId, course: c._id, order: orderId },
        { upsert: true, new: true }
      )
    )
  );
}
