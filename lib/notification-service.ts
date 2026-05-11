import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export interface NotificationOptions {
  title: string;
  body: string;
  data?: Record<string, any>;
  badge?: number;
}

class NotificationService {
  private isInitialized = false;

  /**
   * Initialize notification service
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Set notification handler
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });

      // Request permissions on iOS
      if (Platform.OS === "ios") {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== "granted") {
          console.warn("Notification permissions not granted");
        }
      }

      this.isInitialized = true;
      console.log("✅ Notification service initialized");
    } catch (error) {
      console.error("Error initializing notification service:", error);
    }
  }

  /**
   * Send local notification
   */
  async sendNotification(options: NotificationOptions): Promise<string | null> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: options.title,
          body: options.body,
          data: options.data || {},
          badge: options.badge || 1,
          sound: "default",
        },
        trigger: null, // Send immediately
      });

      return notificationId;
    } catch (error) {
      console.error("Error sending notification:", error);
      return null;
    }
  }

  /**
   * Send scheduled notification
   */
  async sendScheduledNotification(
    options: NotificationOptions,
    delayMs: number
  ): Promise<string | null> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: options.title,
          body: options.body,
          data: options.data || {},
          badge: options.badge || 1,
          sound: "default",
        },
        trigger: { seconds: Math.ceil(delayMs / 1000) } as any,
      });

      return notificationId;
    } catch (error) {
      console.error("Error sending scheduled notification:", error);
      return null;
    }
  }

  /**
   * Cancel notification
   */
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error("Error canceling notification:", error);
    }
  }

  /**
   * Cancel all notifications
   */
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error("Error canceling all notifications:", error);
    }
  }

  /**
   * Service activated notification
   */
  async notifyServiceActivated(): Promise<void> {
    await this.sendNotification({
      title: "الخدمة نشطة",
      body: "تم تفعيل خدمة مكافحة الارتداد بنجاح",
      data: { type: "service_activated" },
    });
  }

  /**
   * Service deactivated notification
   */
  async notifyServiceDeactivated(): Promise<void> {
    await this.sendNotification({
      title: "الخدمة معطلة",
      body: "تم إيقاف خدمة مكافحة الارتداد",
      data: { type: "service_deactivated" },
    });
  }

  /**
   * Calibration completed notification
   */
  async notifyCalibrationCompleted(): Promise<void> {
    await this.sendNotification({
      title: "تمت المعايرة",
      body: "تم حفظ معايرة منطقة الإطلاق بنجاح",
      data: { type: "calibration_completed" },
    });
  }

  /**
   * Error notification
   */
  async notifyError(message: string): Promise<void> {
    await this.sendNotification({
      title: "خطأ",
      body: message,
      data: { type: "error" },
    });
  }

  /**
   * Warning notification
   */
  async notifyWarning(message: string): Promise<void> {
    await this.sendNotification({
      title: "تحذير",
      body: message,
      data: { type: "warning" },
    });
  }
}

export const notificationService = new NotificationService();
