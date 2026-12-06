import { Request, Response, NextFunction } from "express";
import logger from "../config/pino";

const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = process.hrtime.bigint();

  const timestamp = new Date().toISOString();

  res.on("finish", () => {
    const endTime = process.hrtime.bigint();

    const responseTime = Number(endTime - startTime) / 1_000_000;

    const statusCode = res.statusCode;

    const logData = {
      timestamp,
      method: req.method,
      url: req.originalUrl,
      statusCode,
      responseTime: `${responseTime.toFixed(2)} ms`,
      ip: req.ip,
    };

    if (statusCode >= 500) {
      logger.error(logData, "Request failed");
    } else if (statusCode >= 400) {
      logger.warn(logData, "Request completed with client error");
    } else {
      logger.info(logData, "Request completed");
    }
  });

  next();
};

export default requestLogger;
