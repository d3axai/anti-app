import AsyncStorage from "@react-native-async-storage/async-storage";

export interface StorageData {
  recoilStrength: number;
  serviceActive: boolean;
  calibrationZone: {
    x: number;
    y: number;
    width: number;
    height: number;
  } | null;
  gestureCount: number;
  appSettings: {
    notificationsEnabled: boolean;
    hapticFeedback: boolean;
    gestureDelay: number;
  };
  serviceMetrics: {
    uptime: number;
    gesturesExecuted: number;
    averageResponseTime: number;
    lastActivated: string;
    totalSessions: number;
  };
}

class StorageService {
  private readonly STORAGE_KEYS = {
    RECOIL_STRENGTH: "recoilStrength",
    SERVICE_ACTIVE: "serviceActive",
    CALIBRATION_ZONE: "calibrationZone",
    GESTURE_COUNT: "gestureCount",
    APP_SETTINGS: "appSettings",
    SERVICE_METRICS: "serviceMetrics",
    LAST_ACTIVATED: "lastActivated",
    TOTAL_SESSIONS: "totalSessions",
  };

  /**
   * Save recoil strength setting
   */
  async saveRecoilStrength(strength: number): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.RECOIL_STRENGTH, strength.toString());
    } catch (error) {
      console.error("Error saving recoil strength:", error);
      throw error;
    }
  }

  /**
   * Load recoil strength setting
   */
  async loadRecoilStrength(): Promise<number> {
    try {
      const value = await AsyncStorage.getItem(this.STORAGE_KEYS.RECOIL_STRENGTH);
      return value ? parseInt(value, 10) : 50;
    } catch (error) {
      console.error("Error loading recoil strength:", error);
      return 50;
    }
  }

  /**
   * Save service active state
   */
  async saveServiceActive(isActive: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.SERVICE_ACTIVE, JSON.stringify(isActive));
      if (isActive) {
        await this.updateLastActivated();
        await this.incrementTotalSessions();
      }
    } catch (error) {
      console.error("Error saving service active state:", error);
      throw error;
    }
  }

  /**
   * Load service active state
   */
  async loadServiceActive(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(this.STORAGE_KEYS.SERVICE_ACTIVE);
      return value ? JSON.parse(value) : false;
    } catch (error) {
      console.error("Error loading service active state:", error);
      return false;
    }
  }

  /**
   * Save calibration zone
   */
  async saveCalibrationZone(zone: {
    x: number;
    y: number;
    width: number;
    height: number;
  }): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.CALIBRATION_ZONE, JSON.stringify(zone));
    } catch (error) {
      console.error("Error saving calibration zone:", error);
      throw error;
    }
  }

  /**
   * Load calibration zone
   */
  async loadCalibrationZone(): Promise<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null> {
    try {
      const value = await AsyncStorage.getItem(this.STORAGE_KEYS.CALIBRATION_ZONE);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error("Error loading calibration zone:", error);
      return null;
    }
  }

  /**
   * Save gesture count
   */
  async saveGestureCount(count: number): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.GESTURE_COUNT, count.toString());
    } catch (error) {
      console.error("Error saving gesture count:", error);
      throw error;
    }
  }

  /**
   * Load gesture count
   */
  async loadGestureCount(): Promise<number> {
    try {
      const value = await AsyncStorage.getItem(this.STORAGE_KEYS.GESTURE_COUNT);
      return value ? parseInt(value, 10) : 0;
    } catch (error) {
      console.error("Error loading gesture count:", error);
      return 0;
    }
  }

  /**
   * Save app settings
   */
  async saveAppSettings(settings: {
    notificationsEnabled: boolean;
    hapticFeedback: boolean;
    gestureDelay: number;
  }): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.APP_SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error("Error saving app settings:", error);
      throw error;
    }
  }

  /**
   * Load app settings
   */
  async loadAppSettings(): Promise<{
    notificationsEnabled: boolean;
    hapticFeedback: boolean;
    gestureDelay: number;
  }> {
    try {
      const value = await AsyncStorage.getItem(this.STORAGE_KEYS.APP_SETTINGS);
      return value
        ? JSON.parse(value)
        : {
            notificationsEnabled: true,
            hapticFeedback: true,
            gestureDelay: 20,
          };
    } catch (error) {
      console.error("Error loading app settings:", error);
      return {
        notificationsEnabled: true,
        hapticFeedback: true,
        gestureDelay: 20,
      };
    }
  }

  /**
   * Save service metrics
   */
  async saveServiceMetrics(metrics: {
    uptime: number;
    gesturesExecuted: number;
    averageResponseTime: number;
    lastActivated: string;
    totalSessions: number;
  }): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.SERVICE_METRICS, JSON.stringify(metrics));
    } catch (error) {
      console.error("Error saving service metrics:", error);
      throw error;
    }
  }

  /**
   * Load service metrics
   */
  async loadServiceMetrics(): Promise<{
    uptime: number;
    gesturesExecuted: number;
    averageResponseTime: number;
    lastActivated: string;
    totalSessions: number;
  }> {
    try {
      const value = await AsyncStorage.getItem(this.STORAGE_KEYS.SERVICE_METRICS);
      return value
        ? JSON.parse(value)
        : {
            uptime: 0,
            gesturesExecuted: 0,
            averageResponseTime: 15,
            lastActivated: "لم يتم التفعيل بعد",
            totalSessions: 0,
          };
    } catch (error) {
      console.error("Error loading service metrics:", error);
      return {
        uptime: 0,
        gesturesExecuted: 0,
        averageResponseTime: 15,
        lastActivated: "لم يتم التفعيل بعد",
        totalSessions: 0,
      };
    }
  }

  /**
   * Update last activated timestamp
   */
  private async updateLastActivated(): Promise<void> {
    try {
      const now = new Date();
      const formattedDate = now.toLocaleString("ar-SA");
      await AsyncStorage.setItem(this.STORAGE_KEYS.LAST_ACTIVATED, formattedDate);
    } catch (error) {
      console.error("Error updating last activated:", error);
    }
  }

  /**
   * Increment total sessions
   */
  private async incrementTotalSessions(): Promise<void> {
    try {
      const current = await AsyncStorage.getItem(this.STORAGE_KEYS.TOTAL_SESSIONS);
      const count = current ? parseInt(current, 10) : 0;
      await AsyncStorage.setItem(this.STORAGE_KEYS.TOTAL_SESSIONS, (count + 1).toString());
    } catch (error) {
      console.error("Error incrementing total sessions:", error);
    }
  }

  /**
   * Clear all data
   */
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(Object.values(this.STORAGE_KEYS));
    } catch (error) {
      console.error("Error clearing all data:", error);
      throw error;
    }
  }

  /**
   * Get all stored data
   */
  async getAllData(): Promise<Partial<StorageData>> {
    try {
      const [strength, active, zone, gestureCount, settings, metrics] = await Promise.all([
        this.loadRecoilStrength(),
        this.loadServiceActive(),
        this.loadCalibrationZone(),
        this.loadGestureCount(),
        this.loadAppSettings(),
        this.loadServiceMetrics(),
      ]);

      return {
        recoilStrength: strength,
        serviceActive: active,
        calibrationZone: zone,
        gestureCount,
        appSettings: settings,
        serviceMetrics: metrics,
      };
    } catch (error) {
      console.error("Error getting all data:", error);
      return {};
    }
  }
}

export const storageService = new StorageService();
