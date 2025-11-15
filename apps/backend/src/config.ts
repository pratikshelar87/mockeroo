import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL || 'file:./dev.db',
  mockBaseUrl: process.env.MOCK_BASE_URL || `http://localhost:${process.env.PORT || 4000}`
};
