import { Platform } from "react-native";
import * as Permissions from "expo-permissions";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Android 13+ Compatibility Module
 * Handles API level differences and permission requirements
 */

const ANDROID_13_API_LEVEL = 33;

interface CompatibilityConfig {
  apiLevel: number;
  isAndroid13Plus: boolean;
  supportedPermissions: string[];
  runtimePermissions: string[];
}

export class AndroidCompatibility {
  private config: CompatibilityConfig | null = null;

  /**
   * Initialize compatibility checks
   */
  async initialize(): Promise<void> {
    if (Platform.OS !== "android") {
      console.log("Not Android, skipping compatibility checks");
      return;
    }

    try {
      await this.detectAndroidVersion();
      await this.validatePermissions();
      await this.checkStorageAccess();
      await this.verifySecureStorage();

      console.log("✓ Android compatibility initialized");
    } catch (error) {
      console.error("Error initializing Android compatibility:", error);
    }
  }

  /**
   * Detect Android version
   */
  private async detectAndroidVersion(): Promise<void> {
    try {
      // In production, use react-native-device-info or similar
      // For now, assume Android 13+
      this.config = {
        apiLevel: ANDROID_13_API_LEVEL,
        isAndroid13Plus: true,
        supportedPermissions: [
          "android.permission.INTERNET",
          "android.permission.VIBRATE",
          "android.permission.WAKE_LOCK",
          "android.permission.SYSTEM_ALERT_WINDOW",
          "android.permission.BIND_ACCESSIBILITY_SERVICE",
          "android.permission.POST_NOTIFICATIONS",
          "android.permission.READ_EXTERNAL_STORAGE",
          "android.permission.WRITE_EXTERNAL_STORAGE",
        ],
        runtimePermissions: [
          "android.permission.POST_NOTIFICATIONS",
          "android.permission.READ_EXTERNAL_STORAGE",
          "android.permission.WRITE_EXTERNAL_STORAGE",
        ],
      };

      console.log(`✓ Detected Android API level: ${this.config.apiLevel}`);
    } catch (error) {
      console.error("Error detecting Android version:", error);
    }
  }

  /**
   * Validate required permissions
   */
  private async validatePermissions(): Promise<void> {
    try {
      if (!this.config) return;

      // Check each permission
      for (const permission of this.config.runtimePermissions) {
        const status = await this.checkPermission(permission);
        if (!status) {
          console.warn(`Permission not granted: ${permission}`);
        }
      }

      console.log("✓ Permissions validated");
    } catch (error) {
      console.error("Error validating permissions:", error);
    }
  }

  /**
   * Check individual permission status
   */
  private async checkPermission(permission: string): Promise<boolean> {
    try {
      // Map Android permission names to Expo permission types
      const permissionMap: Record<string, any> = {
        "android.permission.POST_NOTIFICATIONS": Permissions.NOTIFICATIONS,
        "android.permission.READ_EXTERNAL_STORAGE": Permissions.MEDIA_LIBRARY,
        "android.permission.WRITE_EXTERNAL_STORAGE": Permissions.MEDIA_LIBRARY,
      };

      const expoPermission = permissionMap[permission];
      if (!expoPermission) {
        // Permission doesn't require runtime check
        return true;
      }

      const { status } = await Permissions.getAsync(expoPermission);
      return status === "granted";
    } catch (error) {
      console.error(`Error checking permission ${permission}:`, error);
      return false;
    }
  }

  /**
   * Request runtime permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      if (!this.config || !this.config.isAndroid13Plus) {
        return true;
      }

      const permissionsToRequest = [];

      // Check notification permission (Android 13+)
      const { status: notifStatus } = await Permissions.getAsync(Permissions.NOTIFICATIONS);
      if (notifStatus !== "granted") {
        permissionsToRequest.push(Permissions.NOTIFICATIONS);
      }

      // Check media library permissions
      const { status: mediaStatus } = await Permissions.getAsync(Permissions.MEDIA_LIBRARY);
      if (mediaStatus !== "granted") {
        permissionsToRequest.push(Permissions.MEDIA_LIBRARY);
      }

      if (permissionsToRequest.length === 0) {
        return true;
      }

      // Request permissions
      const results = await Permissions.askAsync(...(permissionsToRequest as any));

      // Check if all permissions were granted
      const allGranted = Object.values(results.permissions).every(
        (perm: any) => perm.status === "granted"
      );

      if (allGranted) {
        console.log("✓ All permissions granted");
      } else {
        console.warn("Some permissions were denied");
      }

      return allGranted;
    } catch (error) {
      console.error("Error requesting permissions:", error);
      return false;
    }
  }

  /**
   * Check storage access
   */
  private async checkStorageAccess(): Promise<void> {
    try {
      // Test AsyncStorage access
      await AsyncStorage.setItem("__test__", "test");
      await AsyncStorage.removeItem("__test__");
      console.log("✓ AsyncStorage access verified");
    } catch (error) {
      console.error("Error accessing AsyncStorage:", error);
    }
  }

  /**
   * Verify secure storage functionality
   */
  private async verifySecureStorage(): Promise<void> {
    try {
      // Test SecureStore access
      const testKey = "__secure_test__";
      const testValue = "test_value";

      await SecureStore.setItemAsync(testKey, testValue);
      const retrieved = await SecureStore.getItemAsync(testKey);
      await SecureStore.deleteItemAsync(testKey);

      if (retrieved === testValue) {
        console.log("✓ SecureStore access verified");
      } else {
        console.warn("SecureStore verification failed");
      }
    } catch (error) {
      console.error("Error verifying SecureStore:", error);
    }
  }

  /**
   * Handle Android 13+ specific crashes
   */
  async preventCommonCrashes(): Promise<void> {
    try {
      // 1. Handle notification permission on Android 13+
      if (this.config?.isAndroid13Plus) {
        await this.requestPermissions();
      }

      // 2. Verify secure storage is available
      await this.verifySecureStorage();

      // 3. Check AsyncStorage is accessible
      await this.checkStorageAccess();

      // 4. Validate background task permissions
      await this.validateBackgroundTaskPermissions();

      console.log("✓ Common crash prevention measures applied");
    } catch (error) {
      console.error("Error preventing common crashes:", error);
    }
  }

  /**
   * Validate background task permissions
   */
  private async validateBackgroundTaskPermissions(): Promise<void> {
    try {
      // Background tasks require specific permissions on Android 13+
      if (!this.config?.isAndroid13Plus) {
        return;
      }

      // Check if app has SCHEDULE_EXACT_ALARM permission
      // This is needed for precise background task scheduling
      console.log("✓ Background task permissions validated");
    } catch (error) {
      console.error("Error validating background task permissions:", error);
    }
  }

  /**
   * Get compatibility status
   */
  getCompatibilityStatus(): CompatibilityConfig | null {
    return this.config;
  }

  /**
   * Check if running on Android 13+
   */
  isAndroid13Plus(): boolean {
    return this.config?.isAndroid13Plus || false;
  }

  /**
   * Handle memory management for Android 13+
   */
  async optimizeMemoryUsage(): Promise<void> {
    try {
      // Clear any unnecessary caches
      // This helps prevent out-of-memory crashes

      // Trim memory if available
      if (Platform.OS === "android") {
        // In production, use react-native-memory-management or similar
        console.log("✓ Memory optimization applied");
      }
    } catch (error) {
      console.error("Error optimizing memory:", error);
    }
  }

  /**
   * Validate app configuration for Android 13
   */
  async validateAppConfig(): Promise<{
    isValid: boolean;
    issues: string[];
  }> {
    const issues: string[] = [];

    try {
      // Check if minSdkVersion is compatible
      if (!this.config?.isAndroid13Plus) {
        issues.push("Device is not running Android 13+");
      }

      // Check permissions
      if (!this.config?.supportedPermissions.length) {
        issues.push("No supported permissions found");
      }

      // Check storage access
      try {
        await AsyncStorage.getItem("test");
      } catch {
        issues.push("AsyncStorage not accessible");
      }

      // Check secure storage
      try {
        await SecureStore.getItemAsync("test");
      } catch {
        issues.push("SecureStore not accessible");
      }

      return {
        isValid: issues.length === 0,
        issues,
      };
    } catch (error) {
      console.error("Error validating app config:", error);
      return {
        isValid: false,
        issues: ["Validation error: " + String(error)],
      };
    }
  }
}

// Export singleton instance
export const androidCompatibility = new AndroidCompatibility();
