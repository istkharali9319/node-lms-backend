const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Notification = require('../models/Notification');
const { success, error } = require('../utils/apiResponse');

exports.createPaymentIntent = async (req, res) => {
  const { courseIds } = req.body;

  const courses = await Course.find({ _id: { $in: courseIds }, status: 'published' });
  if (courses.length !== courseIds.length) return error(res, 'One or more courses not found', 404);

  const totalAmount = courses.reduce((sum, c) => sum + (c.discountPrice || c.price), 0);
  const finalAmount = totalAmount;

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(finalAmount * 100),
    currency: 'usd',
    metadata: { studentId: req.user.id, courseIds: courseIds.join(',') },
  });

  const order = await Order.create({
    student: req.user.id,
    items: courses.map((c) => ({ course: c._id, price: c.discountPrice || c.price })),
    totalAmount,
    finalAmount,
    paymentIntentId: paymentIntent.id,
  });

  success(res, { clientSecret: paymentIntent.client_secret, orderId: order._id });
};

exports.confirmOrder = async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order || order.student.toString() !== req.user.id) return error(res, 'Order not found', 404);
  if (order.status === 'completed') return error(res, 'Order already completed', 400);

  const paymentIntent = await stripe.paymentIntents.retrieve(order.paymentIntentId);
  if (paymentIntent.status !== 'succeeded') return error(res, 'Payment not completed', 400);

  order.status = 'completed';
  await order.save();

  const enrollments = await Promise.all(
    order.items.map(({ course }) =>
      Enrollment.findOneAndUpdate(
        { student: req.user.id, course },
        { student: req.user.id, course, order: order._id },
        { upsert: true, new: true }
      )
    )
  );

  await Course.updateMany(
    { _id: { $in: order.items.map((i) => i.course) } },
    { $inc: { enrollmentCount: 1 } }
  );

  await Notification.create({
    recipient: req.user.id,
    type: 'payment',
    title: 'Payment Successful',
    message: `Your order of $${order.finalAmount} was processed successfully.`,
    link: '/dashboard',
  });

  success(res, { order, enrollments });
};

exports.getOrderHistory = async (req, res) => {
  const orders = await Order.find({ student: req.user.id })
    .populate('items.course', 'title thumbnail')
    .sort('-createdAt');
  success(res, orders);
};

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
    await Order.findOneAndUpdate({ paymentIntentId: pi.id }, { status: 'completed', receiptUrl: pi.charges?.data[0]?.receipt_url });
  }

  res.json({ received: true });
};
