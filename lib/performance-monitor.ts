import { storageService } from "./storage-service";

export interface PerformanceMetrics {
  uptime: number;
  gesturesExecuted: number;
  averageResponseTime: number;
  lastActivated: string;
  totalSessions: number;
  stability: number;
  resourceUsage: number;
  batteryUsage: number;
}

class PerformanceMonitor {
  private startTime: number = 0;
  private gestureTimings: number[] = [];
  private maxTimings = 100; // Keep last 100 timings

  /**
   * Start monitoring
   */
  start(): void {
    this.startTime = Date.now();
    console.log("✅ Performance monitoring started");
  }

  /**
   * Stop monitoring
   */
  stop(): void {
    this.startTime = 0;
    console.log("✅ Performance monitoring stopped");
  }

  /**
   * Record gesture timing
   */
  recordGestureTiming(responseTimeMs: number): void {
    this.gestureTimings.push(responseTimeMs);

    // Keep only last N timings
    if (this.gestureTimings.length > this.maxTimings) {
      this.gestureTimings.shift();
    }
  }

  /**
   * Get average response time
   */
  getAverageResponseTime(): number {
    if (this.gestureTimings.length === 0) return 15;

    const sum = this.gestureTimings.reduce((a, b) => a + b, 0);
    return Math.round(sum / this.gestureTimings.length);
  }

  /**
   * Get uptime in seconds
   */
  getUptime(): number {
    if (this.startTime === 0) return 0;
    return Math.floor((Date.now() - this.startTime) / 1000);
  }

  /**
   * Get stability percentage
   */
  getStability(): number {
    // Simulate stability based on response time consistency
    if (this.gestureTimings.length < 2) return 100;

    const avg = this.getAverageResponseTime();
    const variance = this.gestureTimings.reduce((sum, timing) => {
      return sum + Math.pow(timing - avg, 2);
    }, 0) / this.gestureTimings.length;

    const stdDev = Math.sqrt(variance);
    const stability = Math.max(0, 100 - stdDev);

    return Math.round(stability);
  }

  /**
   * Get resource usage percentage (simulated)
   */
  getResourceUsage(): number {
    // Simulate resource usage based on gesture frequency
    const recentGestures = this.gestureTimings.slice(-10).length;
    return Math.min(100, recentGestures * 2);
  }

  /**
   * Get battery usage percentage (simulated)
   */
  getBatteryUsage(): number {
    // Simulate battery usage based on uptime and gesture frequency
    const uptime = this.getUptime();
    const gestureFrequency = this.gestureTimings.length;

    // Rough estimate: 1% per hour + 0.1% per gesture
    const uptimeBattery = (uptime / 3600) * 1;
    const gestureBattery = gestureFrequency * 0.1;

    return Math.min(100, uptimeBattery + gestureBattery);
  }

  /**
   * Get all metrics
   */
  async getMetrics(): Promise<PerformanceMetrics> {
    const metrics = await storageService.loadServiceMetrics();

    return {
      uptime: this.getUptime(),
      gesturesExecuted: metrics.gesturesExecuted,
      averageResponseTime: this.getAverageResponseTime(),
      lastActivated: metrics.lastActivated,
      totalSessions: metrics.totalSessions,
      stability: this.getStability(),
      resourceUsage: this.getResourceUsage(),
      batteryUsage: this.getBatteryUsage(),
    };
  }

  /**
   * Reset metrics
   */
  reset(): void {
    this.startTime = 0;
    this.gestureTimings = [];
  }
}

export const performanceMonitor = new PerformanceMonitor();
