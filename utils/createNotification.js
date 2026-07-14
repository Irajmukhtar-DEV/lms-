const Notification = require('../models/Notification');

const createNotification = async (userId, title, message, type = 'general') => {
  try {
    await Notification.create({
      user: userId,
      title,
      message,
      type,
    });
  } catch (error) {
    console.error('Notification creation failed:', error.message);
  }
};

module.exports = createNotification;