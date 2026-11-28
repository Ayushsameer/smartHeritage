// backend/src/utils/index.js
// Utility helpers for backend services

function formatSlotDisplay(startTime, endTime) {
  return `${startTime} - ${endTime}`;
}

function parseDateOnly(dateString) {
  const d = new Date(dateString);
  d.setHours(0, 0, 0, 0);
  return d;
}

module.exports = {
  formatSlotDisplay,
  parseDateOnly,
};
