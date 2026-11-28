// lib/slotTime.js
// Utility functions for parsing time slots and checking +/- 15 minute grace windows

export function parseSlotTime(timeStr) {
  if (!timeStr) return { hours: 0, minutes: 0 };
  const parts = timeStr.trim().split(" ");
  const time = parts[0];
  const period = parts[1] || "AM";

  const [hStr, mStr] = time.split(":");
  let hours = parseInt(hStr, 10);
  const minutes = parseInt(mStr || "0", 10);

  if (period.toUpperCase() === "PM" && hours < 12) {
    hours += 12;
  }
  if (period.toUpperCase() === "AM" && hours === 12) {
    hours = 0;
  }

  return { hours, minutes };
}

export function isWithinSlotWindow(dateStr, startTimeStr, endTimeStr, graceMinutes = 15) {
  const now = new Date();

  // Create slot start time
  const startObj = parseSlotTime(startTimeStr);
  const slotStart = new Date(`${dateStr}T00:00:00`);
  slotStart.setHours(startObj.hours, startObj.minutes, 0, 0);

  // Create slot end time
  const endObj = parseSlotTime(endTimeStr);
  const slotEnd = new Date(`${dateStr}T00:00:00`);
  slotEnd.setHours(endObj.hours, endObj.minutes, 0, 0);

  // If slot crosses midnight into the next day (e.g., 10:00 PM – 01:00 AM)
  if (slotEnd <= slotStart) {
    slotEnd.setDate(slotEnd.getDate() + 1);
  }

  // Apply configurable grace period (+/- 15 min)
  const windowStart = new Date(slotStart.getTime() - graceMinutes * 60 * 1000);
  const windowEnd = new Date(slotEnd.getTime() + graceMinutes * 60 * 1000);

  return {
    isWithin: now >= windowStart && now <= windowEnd,
    windowStart,
    windowEnd,
    slotStart,
    slotEnd,
  };
}
