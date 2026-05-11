import { notificationService } from "./notification-service";

export enum ErrorSeverity {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical",
}

export interface AppError {
  code: string;
  message: string;
  severity: ErrorSeverity;
  timestamp: Date;
  context?: Record<string, any>;
}

class ErrorHandler {
  private errorLog: AppError[] = [];
  private maxLogSize = 50;

  /**
   * Handle error
   */
  async handleError(
    code: string,
    message: string,
    severity: ErrorSeverity = ErrorSeverity.MEDIUM,
    context?: Record<string, any>
  ): Promise<void> {
    const error: AppError = {
      code,
      message,
      severity,
      timestamp: new Date(),
      context,
    };

    // Log error
    this.logError(error);

    // Notify user based on severity
    if (severity === ErrorSeverity.HIGH || severity === ErrorSeverity.CRITICAL) {
      await notificationService.notifyError(message);
    }

    // Log to console
    console.error(`[${code}] ${message}`, context);
  }

  /**
   * Log error
   */
  private logError(error: AppError): void {
    this.errorLog.push(error);

    // Keep only last N errors
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog.shift();
    }
  }

  /**
   * Get error log
   */
  getErrorLog(): AppError[] {
    return [...this.errorLog];
  }

  /**
   * Clear error log
   */
  clearErrorLog(): void {
    this.errorLog = [];
  }

  /**
   * Get recent errors
   */
  getRecentErrors(count: number = 10): AppError[] {
    return this.errorLog.slice(-count);
  }

  /**
   * Handle service error
   */
  async handleServiceError(message: string, context?: Record<string, any>): Promise<void> {
    await this.handleError("SERVICE_ERROR", message, ErrorSeverity.HIGH, context);
  }

  /**
   * Handle calibration error
   */
  async handleCalibrationError(message: string, context?: Record<string, any>): Promise<void> {
    await this.handleError("CALIBRATION_ERROR", message, ErrorSeverity.MEDIUM, context);
  }

  /**
   * Handle storage error
   */
  async handleStorageError(message: string, context?: Record<string, any>): Promise<void> {
    await this.handleError("STORAGE_ERROR", message, ErrorSeverity.MEDIUM, context);
  }

  /**
   * Handle permission error
   */
  async handlePermissionError(message: string, context?: Record<string, any>): Promise<void> {
    await this.handleError("PERMISSION_ERROR", message, ErrorSeverity.HIGH, context);
  }

  /**
   * Handle network error
   */
  async handleNetworkError(message: string, context?: Record<string, any>): Promise<void> {
    await this.handleError("NETWORK_ERROR", message, ErrorSeverity.MEDIUM, context);
  }

  /**
   * Handle critical error
   */
  async handleCriticalError(message: string, context?: Record<string, any>): Promise<void> {
    await this.handleError("CRITICAL_ERROR", message, ErrorSeverity.CRITICAL, context);
  }
}

export const errorHandler = new ErrorHandler();
