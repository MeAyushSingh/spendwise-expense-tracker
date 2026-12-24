import mongoose from 'mongoose';
import { MONTH_REGEX } from '../utils/helpers.js';

const budgetSchema = new mongoose.Schema(
  {
    month: {
      type: String,
      required: [true, 'Month is required'],
      unique: true,
      match: [MONTH_REGEX, 'Month must be in YYYY-MM format'],
    },
    limit: {
      type: Number,
      required: [true, 'Budget limit is required'],
      min: [1, 'Budget limit must be at least ₹1'],
      max: [100000000, 'Budget limit exceeds the allowed maximum'],
    },
  },
  {
    timestamps: true,
  }
);

export const Budget = mongoose.model('Budget', budgetSchema);
