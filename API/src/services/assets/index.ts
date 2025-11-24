import moment from 'moment-timezone';
import dotenv from 'dotenv';

dotenv.config();

export function assetDate(date: Date) {
  const zone = process.env.ZONE || 'UTC';
  const convertedDate = moment.tz(date, zone);

  return convertedDate.toDate();
}