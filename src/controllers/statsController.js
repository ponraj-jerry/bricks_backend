import { db } from '../data/db.js';

export const getStats = async (req, res, next) => {
  try {
    const stats = await db.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
};
