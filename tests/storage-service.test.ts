import { describe, it, expect, beforeEach, vi } from "vitest";
import { storageService } from "@/lib/storage-service";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Mock AsyncStorage
vi.mock("@react-native-async-storage/async-storage");

describe("StorageService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("saveRecoilStrength", () => {
    it("should save recoil strength to storage", async () => {
      const strength = 75;
      await storageService.saveRecoilStrength(strength);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith("recoilStrength", "75");
    });
  });

  describe("loadRecoilStrength", () => {
    it("should load recoil strength from storage", async () => {
      (AsyncStorage.getItem as any).mockResolvedValueOnce("75");

      const strength = await storageService.loadRecoilStrength();

      expect(strength).toBe(75);
      expect(AsyncStorage.getItem).toHaveBeenCalledWith("recoilStrength");
    });

    it("should return default value if not found", async () => {
      (AsyncStorage.getItem as any).mockResolvedValueOnce(null);

      const strength = await storageService.loadRecoilStrength();

      expect(strength).toBe(50);
    });
  });

  describe("saveServiceActive", () => {
    it("should save service active state", async () => {
      await storageService.saveServiceActive(true);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith("serviceActive", "true");
    });
  });

  describe("loadServiceActive", () => {
    it("should load service active state", async () => {
      (AsyncStorage.getItem as any).mockResolvedValueOnce("true");

      const isActive = await storageService.loadServiceActive();

      expect(isActive).toBe(true);
    });

    it("should return false if not found", async () => {
      (AsyncStorage.getItem as any).mockResolvedValueOnce(null);

      const isActive = await storageService.loadServiceActive();

      expect(isActive).toBe(false);
    });
  });

  describe("saveCalibrationZone", () => {
    it("should save calibration zone", async () => {
      const zone = { x: 100, y: 200, width: 60, height: 80 };
      await storageService.saveCalibrationZone(zone);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "calibrationZone",
        JSON.stringify(zone)
      );
    });
  });

  describe("loadCalibrationZone", () => {
    it("should load calibration zone", async () => {
      const zone = { x: 100, y: 200, width: 60, height: 80 };
      (AsyncStorage.getItem as any).mockResolvedValueOnce(JSON.stringify(zone));

      const loadedZone = await storageService.loadCalibrationZone();

      expect(loadedZone).toEqual(zone);
    });

    it("should return null if not found", async () => {
      (AsyncStorage.getItem as any).mockResolvedValueOnce(null);

      const loadedZone = await storageService.loadCalibrationZone();

      expect(loadedZone).toBeNull();
    });
  });

  describe("saveGestureCount", () => {
    it("should save gesture count", async () => {
      await storageService.saveGestureCount(42);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith("gestureCount", "42");
    });
  });

  describe("loadGestureCount", () => {
    it("should load gesture count", async () => {
      (AsyncStorage.getItem as any).mockResolvedValueOnce("42");

      const count = await storageService.loadGestureCount();

      expect(count).toBe(42);
    });

    it("should return 0 if not found", async () => {
      (AsyncStorage.getItem as any).mockResolvedValueOnce(null);

      const count = await storageService.loadGestureCount();

      expect(count).toBe(0);
    });
  });

  describe("clearAllData", () => {
    it("should clear all data from storage", async () => {
      await storageService.clearAllData();

      expect(AsyncStorage.multiRemove).toHaveBeenCalled();
    });
  });
});
