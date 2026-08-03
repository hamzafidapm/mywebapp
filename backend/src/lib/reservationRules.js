const prisma = require("../db");

const SLOTS = ["4:30", "5:00", "5:30", "6:00", "6:30", "7:00", "7:30", "8:00", "8:45", "9:15"];
const MAX_PER_SLOT = Number(process.env.MAX_RESERVATIONS_PER_SLOT || 8);

function parseDateOnly(value) {
  // Expect "YYYY-MM-DD"; build a UTC date at midnight so day comparisons are stable.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return null;
  const d = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function isPastDate(date) {
  const today = new Date();
  const todayUTC = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  return date.getTime() < todayUTC.getTime();
}

async function countForSlot(date, timeSlot) {
  return prisma.reservation.count({
    where: { date, timeSlot, status: { not: "CANCELLED" } }
  });
}

module.exports = { SLOTS, MAX_PER_SLOT, parseDateOnly, isPastDate, countForSlot };
