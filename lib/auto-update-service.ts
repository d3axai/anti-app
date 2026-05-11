import AsyncStorage from "@react-native-async-storage/async-storage";
import * as BackgroundFetch from "expo-background-fetch";
import * as TaskManager from "expo-task-manager";
import { encryptionService } from "./encryption-service";

/**
 * Auto-update service that:
 * - Checks for updates weekly
 * - Rotates encryption keys automatically
 * - Updates obfuscation paths
 * - Maintains stealth mode
 */

const UPDATE_CHECK_TASK = "auto_update_check_task";
const UPDATE_CHECK_INTERVAL = 7 * 24 * 60 * 60; // 7 days in seconds
const OBFUSCATION_ROTATION_INTERVAL = 7 * 24 * 60 * 60 * 1000; // 7 days

interface UpdateManifest {
  version: string;
  timestamp: number;
  encryptionKeyRotation: boolean;
  obfuscationUpdate: boolean;
  updatePath: string;
  checksum: string;
}

interface UpdateConfig {
  lastUpdateCheck: number;
  lastKeyRotation: number;
  lastObfuscationUpdate: number;
  currentObfuscationPath: string;
  updateHistory: UpdateManifest[];
}

export class AutoUpdateService {
  private updateConfig: UpdateConfig | null = null;
  private isInitialized = false;

  /**
   * Initialize auto-update service
   */
  async initialize(): Promise<void> {
    try {
      await this.loadUpdateConfig();
      await this.registerBackgroundTask();
      this.isInitialized = true;

      // Perform initial checks
      await this.checkForUpdates();
      await this.checkKeyRotation();
      await this.checkObfuscationUpdate();

      console.log("✓ Auto-update service initialized");
    } catch (error) {
      console.error("Error initializing auto-update service:", error);
    }
  }

  /**
   * Register background task for automatic updates
   */
  private async registerBackgroundTask(): Promise<void> {
    try {
      // Define the background task
      TaskManager.defineTask(UPDATE_CHECK_TASK, async () => {
        try {
          await this.checkForUpdates();
          await this.checkKeyRotation();
          await this.checkObfuscationUpdate();
          return BackgroundFetch.BackgroundFetchResult.NewData;
        } catch (error) {
          console.error("Background task error:", error);
          return BackgroundFetch.BackgroundFetchResult.Failed;
        }
      });

      // Register the background fetch
      await BackgroundFetch.registerTaskAsync(UPDATE_CHECK_TASK, {
        minimumInterval: UPDATE_CHECK_INTERVAL,
        stopOnTerminate: false,
        startOnBoot: true,
      });

      console.log("✓ Background update task registered");
    } catch (error) {
      console.error("Error registering background task:", error);
    }
  }

  /**
   * Check for updates
   */
  async checkForUpdates(): Promise<void> {
    try {
      if (!this.updateConfig) {
        await this.loadUpdateConfig();
      }

      const now = Date.now();
      const lastCheck = this.updateConfig?.lastUpdateCheck || 0;

      // Check if enough time has passed
      if (now - lastCheck < UPDATE_CHECK_INTERVAL * 1000) {
        return;
      }

      // Simulate update check (in production, check remote server)
      const manifest = await this.fetchUpdateManifest();

      if (manifest) {
        await this.applyUpdate(manifest);
      }

      // Update last check time
      if (this.updateConfig) {
        this.updateConfig.lastUpdateCheck = now;
        await this.saveUpdateConfig();
      }

      console.log("✓ Update check completed");
    } catch (error) {
      console.error("Error checking for updates:", error);
    }
  }

  /**
   * Check if key rotation is needed
   */
  async checkKeyRotation(): Promise<void> {
    try {
      if (!this.updateConfig) {
        await this.loadUpdateConfig();
      }

      const now = Date.now();
      const lastRotation = this.updateConfig?.lastKeyRotation || 0;

      // Rotate key if needed
      if (now - lastRotation > OBFUSCATION_ROTATION_INTERVAL) {
        await encryptionService.rotateEncryptionKey();

        if (this.updateConfig) {
          this.updateConfig.lastKeyRotation = now;
          await this.saveUpdateConfig();
        }

        console.log("✓ Encryption key rotated");
      }
    } catch (error) {
      console.error("Error checking key rotation:", error);
    }
  }

  /**
   * Check if obfuscation update is needed
   */
  async checkObfuscationUpdate(): Promise<void> {
    try {
      if (!this.updateConfig) {
        await this.loadUpdateConfig();
      }

      const now = Date.now();
      const lastUpdate = this.updateConfig?.lastObfuscationUpdate || 0;

      // Update obfuscation path if needed
      if (now - lastUpdate > OBFUSCATION_ROTATION_INTERVAL) {
        const newPath = this.generateObfuscationPath();

        if (this.updateConfig) {
          this.updateConfig.currentObfuscationPath = newPath;
          this.updateConfig.lastObfuscationUpdate = now;
          await this.saveUpdateConfig();
        }

        console.log("✓ Obfuscation path updated");
      }
    } catch (error) {
      console.error("Error checking obfuscation update:", error);
    }
  }

  /**
   * Fetch update manifest from remote source
   */
  private async fetchUpdateManifest(): Promise<UpdateManifest | null> {
    try {
      // In production, fetch from secure remote server
      // For now, return null (no updates)
      return null;
    } catch (error) {
      console.error("Error fetching update manifest:", error);
      return null;
    }
  }

  /**
   * Apply update
   */
  private async applyUpdate(manifest: UpdateManifest): Promise<void> {
    try {
      // Verify checksum
      const isValid = await this.verifyManifest(manifest);

      if (!isValid) {
        throw new Error("Invalid update manifest");
      }

      // Apply encryption key rotation if needed
      if (manifest.encryptionKeyRotation) {
        await encryptionService.rotateEncryptionKey();
      }

      // Apply obfuscation update if needed
      if (manifest.obfuscationUpdate) {
        const newPath = this.generateObfuscationPath();
        if (this.updateConfig) {
          this.updateConfig.currentObfuscationPath = newPath;
        }
      }

      // Add to update history
      if (this.updateConfig) {
        this.updateConfig.updateHistory.push(manifest);
        // Keep only last 10 updates
        if (this.updateConfig.updateHistory.length > 10) {
          this.updateConfig.updateHistory.shift();
        }
        await this.saveUpdateConfig();
      }

      console.log("✓ Update applied successfully");
    } catch (error) {
      console.error("Error applying update:", error);
    }
  }

  /**
   * Verify update manifest integrity
   */
  private async verifyManifest(manifest: UpdateManifest): Promise<boolean> {
    try {
      // In production, verify cryptographic signature
      // For now, just verify basic structure
      return !!(
        manifest.version &&
        manifest.timestamp &&
        manifest.checksum &&
        manifest.updatePath
      );
    } catch (error) {
      console.error("Error verifying manifest:", error);
      return false;
    }
  }

  /**
   * Generate new obfuscation path
   */
  private generateObfuscationPath(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const path = `${timestamp}_${random}`;
    return Buffer.from(path).toString("base64");
  }

  /**
   * Load update configuration
   */
  private async loadUpdateConfig(): Promise<void> {
    try {
      const config = await AsyncStorage.getItem("update_config");
      if (config) {
        this.updateConfig = JSON.parse(config);
      } else {
        this.updateConfig = {
          lastUpdateCheck: Date.now(),
          lastKeyRotation: Date.now(),
          lastObfuscationUpdate: Date.now(),
          currentObfuscationPath: this.generateObfuscationPath(),
          updateHistory: [],
        };
        await this.saveUpdateConfig();
      }
    } catch (error) {
      console.error("Error loading update config:", error);
      this.updateConfig = {
        lastUpdateCheck: Date.now(),
        lastKeyRotation: Date.now(),
        lastObfuscationUpdate: Date.now(),
        currentObfuscationPath: this.generateObfuscationPath(),
        updateHistory: [],
      };
    }
  }

  /**
   * Save update configuration
   */
  private async saveUpdateConfig(): Promise<void> {
    try {
      if (this.updateConfig) {
        await AsyncStorage.setItem("update_config", JSON.stringify(this.updateConfig));
      }
    } catch (error) {
      console.error("Error saving update config:", error);
    }
  }

  /**
   * Get update status
   */
  async getUpdateStatus(): Promise<{
    isInitialized: boolean;
    lastUpdateCheck: number;
    lastKeyRotation: number;
    lastObfuscationUpdate: number;
    updateHistoryCount: number;
  }> {
    if (!this.updateConfig) {
      await this.loadUpdateConfig();
    }

    return {
      isInitialized: this.isInitialized,
      lastUpdateCheck: (this.updateConfig?.lastUpdateCheck as number) || 0,
      lastKeyRotation: (this.updateConfig?.lastKeyRotation as number) || 0,
      lastObfuscationUpdate: (this.updateConfig?.lastObfuscationUpdate as number) || 0,
      updateHistoryCount: (this.updateConfig?.updateHistory.length as number) || 0,
    };
  }

  /**
   * Force update check (for testing)
   */
  async forceUpdateCheck(): Promise<void> {
    await this.checkForUpdates();
    await this.checkKeyRotation();
    await this.checkObfuscationUpdate();
  }

  /**
   * Get obfuscation path
   */
  getObfuscationPath(): string {
    return this.updateConfig?.currentObfuscationPath || "";
  }
}

// Export singleton instance
export const autoUpdateService = new AutoUpdateService();
