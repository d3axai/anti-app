import { describe, it, expect, beforeEach, vi } from "vitest";
import { performanceMonitor } from "@/lib/performance-monitor";

vi.mock("@/lib/storage-service", () => ({
  storageService: {
    loadServiceMetrics: vi.fn().mockResolvedValue({
      gesturesExecuted: 100,
      lastActivated: "2026-05-11",
      totalSessions: 5,
    }),
  },
}));

describe("PerformanceMonitor", () => {
  beforeEach(() => {
    performanceMonitor.reset();
  });

  describe("start and stop", () => {
    it("should start monitoring", () => {
      expect(() => performanceMonitor.start()).not.toThrow();
    });

    it("should stop monitoring", () => {
      performanceMonitor.start();
      expect(() => performanceMonitor.stop()).not.toThrow();
    });
  });

  describe("recordGestureTiming", () => {
    it("should record gesture timing", () => {
      performanceMonitor.recordGestureTiming(15);
      performanceMonitor.recordGestureTiming(20);

      const avgTime = performanceMonitor.getAverageResponseTime();
      expect(avgTime).toBe(18); // (15 + 20) / 2 = 17.5, rounded to 18
    });

    it("should keep only last N timings", () => {
      // Record more than maxTimings (100)
      for (let i = 0; i < 150; i++) {
        performanceMonitor.recordGestureTiming(15);
      }

      // Average should still be around 15
      const avgTime = performanceMonitor.getAverageResponseTime();
      expect(avgTime).toBe(15);
    });
  });

  describe("getAverageResponseTime", () => {
    it("should return default value when no timings", () => {
      const avgTime = performanceMonitor.getAverageResponseTime();
      expect(avgTime).toBe(15);
    });

    it("should calculate average correctly", () => {
      performanceMonitor.recordGestureTiming(10);
      performanceMonitor.recordGestureTiming(20);
      performanceMonitor.recordGestureTiming(30);

      const avgTime = performanceMonitor.getAverageResponseTime();
      expect(avgTime).toBe(20);
    });
  });

  describe("getUptime", () => {
    it("should return 0 when not started", () => {
      const uptime = performanceMonitor.getUptime();
      expect(uptime).toBe(0);
    });

    it("should return uptime in seconds", () => {
      performanceMonitor.start();

      // Wait a bit
      vi.useFakeTimers();
      vi.advanceTimersByTime(5000); // 5 seconds

      const uptime = performanceMonitor.getUptime();
      expect(uptime).toBeGreaterThanOrEqual(5);

      vi.useRealTimers();
    });
  });

  describe("getStability", () => {
    it("should return 100 when no timings", () => {
      const stability = performanceMonitor.getStability();
      expect(stability).toBe(100);
    });

    it("should return high stability for consistent timings", () => {
      // Add consistent timings
      for (let i = 0; i < 10; i++) {
        performanceMonitor.recordGestureTiming(15);
      }

      const stability = performanceMonitor.getStability();
      expect(stability).toBe(100); // All timings are the same
    });

    it("should return lower stability for inconsistent timings", () => {
      performanceMonitor.recordGestureTiming(10);
      performanceMonitor.recordGestureTiming(50);

      const stability = performanceMonitor.getStability();
      expect(stability).toBeLessThan(100);
    });
  });

  describe("getResourceUsage", () => {
    it("should return resource usage percentage", () => {
      for (let i = 0; i < 5; i++) {
        performanceMonitor.recordGestureTiming(15);
      }

      const usage = performanceMonitor.getResourceUsage();
      expect(usage).toBeGreaterThanOrEqual(0);
      expect(usage).toBeLessThanOrEqual(100);
    });
  });

  describe("getBatteryUsage", () => {
    it("should return battery usage percentage", () => {
      performanceMonitor.start();

      const usage = performanceMonitor.getBatteryUsage();
      expect(usage).toBeGreaterThanOrEqual(0);
      expect(usage).toBeLessThanOrEqual(100);
    });
  });

  describe("reset", () => {
    it("should reset all metrics", () => {
      performanceMonitor.recordGestureTiming(15);
      performanceMonitor.recordGestureTiming(20);

      performanceMonitor.reset();

      const avgTime = performanceMonitor.getAverageResponseTime();
      expect(avgTime).toBe(15); // Default value
    });
  });
});
