import winston from 'winston';
import path from 'path';
import { format } from 'winston';

const { combine, timestamp, json, errors } = format;

interface LoggerConfig {
  createLogger: (name: string) => winston.Logger;
  logger: winston.Logger;
}
import fs from 'fs';

const logDir = path.join(__dirname, '../logs');

// Create the directory if it doesn't exist
try {
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
  }
} catch (err) {
  console.error('Error creating log directory:', err);
}

const baseLogger = winston.createLogger({
  level: 'info',
  format: combine(
    timestamp(),
    errors({ stack: true }),
    json()
  ),
  defaultMeta: { service: 'auth-service' },
  transports: [
    // Write all logs to file
    new winston.transports.File({
      filename: path.join(logDir, 'auth.log'),
      maxFiles: 5,
      maxsize: 10485760 // 10MB
    }),
    // Write error logs to separate file
    new winston.transports.File({
      filename: path.join(logDir, 'auth-error.log'),
      level: 'error',
      maxFiles: 5,
      maxsize: 10485760 // 10MB
    })
  ]
});

// Add console transport in development
if (process.env.NODE_ENV !== 'production') {
  baseLogger.add(new winston.transports.Console({
    format: combine(
      timestamp(),
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

const logger = {
  createLogger: (name: string) => {
    const childLogger = baseLogger.child({ name });
    return childLogger;
  },
  ...baseLogger
};

export default logger;
