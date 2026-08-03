const express = require("express");
const cors = require("cors");

const menuRouter = require("./routes/menu");
const adminMenuRouter = require("./routes/adminMenu");
const reservationsRouter = require("./routes/reservations");
const adminReservationsRouter = require("./routes/adminReservations");
const contactRouter = require("./routes/contact");
const adminContactRouter = require("./routes/adminContact");
const reviewsRouter = require("./routes/reviews");
const adminReviewsRouter = require("./routes/adminReviews");
const adminAuthRouter = require("./routes/admin");
const customerAuthRouter = require("./routes/auth");

function createApp() {
  const app = express();

  const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((s) => s.trim());
  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json());

  app.get("/api/health", (req, res) => res.json({ ok: true }));

  app.use("/api/menu", menuRouter);
  app.use("/api/reservations", reservationsRouter);
  app.use("/api/contact", contactRouter);
  app.use("/api/reviews", reviewsRouter);
  app.use("/api/auth", customerAuthRouter);

  app.use("/api/admin", adminAuthRouter);
  app.use("/api/admin/menu", adminMenuRouter);
  app.use("/api/admin/reservations", adminReservationsRouter);
  app.use("/api/admin/contact", adminContactRouter);
  app.use("/api/admin/reviews", adminReviewsRouter);

  app.use((req, res) => res.status(404).json({ error: "Not found." }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error." });
  });

  return app;
}

module.exports = { createApp };
