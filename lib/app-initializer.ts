import { encryptionService } from "./encryption-service";
import { autoUpdateService } from "./auto-update-service";
import { androidCompatibility } from "./android-compatibility";
import { crashPrevention } from "./crash-prevention";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * App Initializer
 * Coordinates initialization of all security and compatibility modules
 */

interface InitializationStatus {
  encryptionReady: boolean;
  updateServiceReady: boolean;
  androidCompatibilityReady: boolean;
  crashPreventionReady: boolean;
  allReady: boolean;
  errors: string[];
}

export class AppInitializer {
  private initStatus: InitializationStatus = {
    encryptionReady: false,
    updateServiceReady: false,
    androidCompatibilityReady: false,
    crashPreventionReady: false,
    allReady: false,
    errors: [],
  };

  /**
   * Initialize all services
   */
  async initializeApp(): Promise<InitializationStatus> {
    try {
      console.log("🚀 Starting app initialization...");

      // Step 1: Initialize crash prevention first (catches any errors during init)
      await this.initCrashPrevention();

      // Step 2: Initialize Android compatibility
      await this.initAndroidCompatibility();

      // Step 3: Initialize encryption
      await this.initEncryption();

      // Step 4: Initialize auto-update service
      await this.initAutoUpdateService();

      // Step 5: Verify all systems
      await this.verifyAllSystems();

      this.initStatus.allReady = this.initStatus.errors.length === 0;

      if (this.initStatus.allReady) {
        console.log("✅ App initialization completed successfully");
      } else {
        console.warn("⚠️ App initialization completed with warnings:", this.initStatus.errors);
      }

      return this.initStatus;
    } catch (error) {
      console.error("❌ Critical error during app initialization:", error);
      this.initStatus.errors.push(`Initialization error: ${String(error)}`);
      this.initStatus.allReady = false;
      return this.initStatus;
    }
  }

  /**
   * Initialize crash prevention
   */
  private async initCrashPrevention(): Promise<void> {
    try {
      console.log("📋 Initializing crash prevention...");
      await crashPrevention.initialize();
      await crashPrevention.preventAndroid13Crashes();
      this.initStatus.crashPreventionReady = true;
      console.log("✓ Crash prevention initialized");
    } catch (error) {
      const errorMsg = `Crash prevention error: ${String(error)}`;
      console.error(errorMsg);
      this.initStatus.errors.push(errorMsg);
    }
  }

  /**
   * Initialize Android compatibility
   */
  private async initAndroidCompatibility(): Promise<void> {
    try {
      console.log("📋 Initializing Android compatibility...");
      await androidCompatibility.initialize();
      await androidCompatibility.preventCommonCrashes();
      this.initStatus.androidCompatibilityReady = true;
      console.log("✓ Android compatibility initialized");
    } catch (error) {
      const errorMsg = `Android compatibility error: ${String(error)}`;
      console.error(errorMsg);
      this.initStatus.errors.push(errorMsg);
    }
  }

  /**
   * Initialize encryption
   */
  private async initEncryption(): Promise<void> {
    try {
      console.log("🔐 Initializing encryption service...");
      await encryptionService.initialize();
      this.initStatus.encryptionReady = true;
      console.log("✓ Encryption service initialized");
    } catch (error) {
      const errorMsg = `Encryption error: ${String(error)}`;
      console.error(errorMsg);
      this.initStatus.errors.push(errorMsg);
    }
  }

  /**
   * Initialize auto-update service
   */
  private async initAutoUpdateService(): Promise<void> {
    try {
      console.log("🔄 Initializing auto-update service...");
      await autoUpdateService.initialize();
      this.initStatus.updateServiceReady = true;
      console.log("✓ Auto-update service initialized");
    } catch (error) {
      const errorMsg = `Auto-update error: ${String(error)}`;
      console.error(errorMsg);
      this.initStatus.errors.push(errorMsg);
    }
  }

  /**
   * Verify all systems are working
   */
  private async verifyAllSystems(): Promise<void> {
    try {
      console.log("🔍 Verifying all systems...");

      // Verify encryption
      if (this.initStatus.encryptionReady) {
        const encStatus = await encryptionService.getEncryptionStatus();
        if (!encStatus.isInitialized) {
          throw new Error("Encryption not properly initialized");
        }
      }

      // Verify Android compatibility
      if (this.initStatus.androidCompatibilityReady) {
        const compat = androidCompatibility.getCompatibilityStatus();
        if (!compat) {
          throw new Error("Android compatibility not properly initialized");
        }
      }

      // Verify auto-update
      if (this.initStatus.updateServiceReady) {
        const updateStatus = await autoUpdateService.getUpdateStatus();
        if (!updateStatus.isInitialized) {
          throw new Error("Auto-update service not properly initialized");
        }
      }

      console.log("✓ All systems verified");
    } catch (error) {
      const errorMsg = `System verification error: ${String(error)}`;
      console.error(errorMsg);
      this.initStatus.errors.push(errorMsg);
    }
  }

  /**
   * Get initialization status
   */
  getStatus(): InitializationStatus {
    return this.initStatus;
  }

  /**
   * Check if app is ready
   */
  isAppReady(): boolean {
    return this.initStatus.allReady;
  }

  /**
   * Get detailed status report
   */
  async getDetailedStatus(): Promise<any> {
    return {
      initialization: this.initStatus,
      encryption: this.initStatus.encryptionReady
        ? await encryptionService.getEncryptionStatus()
        : null,
      androidCompatibility: this.initStatus.androidCompatibilityReady
        ? androidCompatibility.getCompatibilityStatus()
        : null,
      autoUpdate: this.initStatus.updateServiceReady
        ? await autoUpdateService.getUpdateStatus()
        : null,
      crashes: this.initStatus.crashPreventionReady
        ? await crashPrevention.getCrashStatistics()
        : null,
    };
  }

  /**
   * Perform health check
   */
  async performHealthCheck(): Promise<{
    healthy: boolean;
    issues: string[];
  }> {
    const issues: string[] = [];

    try {
      // Check encryption
      if (this.initStatus.encryptionReady) {
        const encStatus = await encryptionService.getEncryptionStatus();
        if (!encStatus.isInitialized) {
          issues.push("Encryption service not initialized");
        }
      }

      // Check Android compatibility
      if (this.initStatus.androidCompatibilityReady) {
        const config = await androidCompatibility.validateAppConfig();
        if (!config.isValid) {
          issues.push(...config.issues);
        }
      }

      // Check storage
      try {
        await AsyncStorage.setItem("__health_check__", "ok");
        await AsyncStorage.removeItem("__health_check__");
      } catch (e) {
        issues.push("Storage access issue");
      }

      // Check crash logs
      if (this.initStatus.crashPreventionReady) {
        const stats = await crashPrevention.getCrashStatistics();
        if (stats.fatalCrashes > 5) {
          issues.push(`High number of fatal crashes: ${stats.fatalCrashes}`);
        }
      }

      return {
        healthy: issues.length === 0,
        issues,
      };
    } catch (error) {
      return {
        healthy: false,
        issues: [`Health check error: ${String(error)}`],
      };
    }
  }

  /**
   * Reset app to default state (for troubleshooting)
   */
  async resetApp(): Promise<void> {
    try {
      console.log("🔄 Resetting app...");

      // Clear crash logs
      await crashPrevention.clearCrashLogs();

      // Clear AsyncStorage
      const keys = await AsyncStorage.getAllKeys();
      await AsyncStorage.multiRemove(keys);

      console.log("✓ App reset completed");
    } catch (error) {
      console.error("Error resetting app:", error);
    }
  }
}

// Export singleton instance
export const appInitializer = new AppInitializer();
