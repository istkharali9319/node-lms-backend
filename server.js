require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`LearnSphere API running on port ${PORT} [${process.env.NODE_ENV}]`);
  });
};

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
  // Only exit in production — in dev keep the server alive
  if (process.env.NODE_ENV === 'production') process.exit(1);
});

start();
