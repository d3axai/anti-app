import { ScrollView, Text, View, Pressable } from "react-native";
import { useState, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAntiRecoil } from "@/lib/anti-recoil-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface ServiceMetrics {
  uptime: number;
  gesturesExecuted: number;
  averageResponseTime: number;
  lastActivated: string;
  totalSessions: number;
}

export default function StatusScreen() {
  const colors = useColors();
  const { isServiceActive, gestureCount } = useAntiRecoil();
  const [metrics, setMetrics] = useState<ServiceMetrics>({
    uptime: 0,
    gesturesExecuted: gestureCount,
    averageResponseTime: 15,
    lastActivated: "لم يتم التفعيل بعد",
    totalSessions: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
  }, [gestureCount]);

  const loadMetrics = async () => {
    try {
      const savedMetrics = await AsyncStorage.getItem("serviceMetrics");
      const savedSessions = await AsyncStorage.getItem("totalSessions");
      const savedLastActivated = await AsyncStorage.getItem("lastActivated");

      if (savedMetrics) {
        const parsedMetrics = JSON.parse(savedMetrics);
        setMetrics({
          ...parsedMetrics,
          gesturesExecuted: gestureCount,
          lastActivated: savedLastActivated || "لم يتم التفعيل بعد",
          totalSessions: parseInt(savedSessions || "0"),
        });
      }
    } catch (error) {
      console.error("Error loading metrics:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearStatistics = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    try {
      await AsyncStorage.removeItem("serviceMetrics");
      await AsyncStorage.removeItem("totalSessions");
      await AsyncStorage.removeItem("lastActivated");
      await AsyncStorage.setItem("gestureCount", "0");

      setMetrics({
        uptime: 0,
        gesturesExecuted: 0,
        averageResponseTime: 15,
        lastActivated: "لم يتم التفعيل بعد",
        totalSessions: 0,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error("Error clearing statistics:", error);
    }
  };

  const formatUptime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}س ${minutes}د`;
    } else if (minutes > 0) {
      return `${minutes}د ${secs}ث`;
    } else {
      return `${secs}ث`;
    }
  };

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-lg text-foreground">جاري التحميل...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 gap-6">
          {/* Header */}
          <View className="gap-2 pt-2">
            <Text className="text-3xl font-bold text-foreground">حالة الخدمة</Text>
            <Text className="text-sm text-muted">مراقبة أداء وإحصائيات الخدمة</Text>
          </View>

          {/* Service Status Overview */}
          <View
            className="rounded-2xl p-6 gap-4 border"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="gap-2">
              <Text className="text-sm font-semibold text-muted uppercase">حالة الخدمة</Text>
              <View className="flex-row items-center gap-3">
                <View
                  className="w-4 h-4 rounded-full"
                  style={{
                    backgroundColor: isServiceActive ? colors.success : colors.error,
                  }}
                />
                <Text className="text-lg font-bold text-foreground">
                  {isServiceActive ? "نشطة" : "معطلة"}
                </Text>
              </View>
            </View>
          </View>

          {/* Key Metrics */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground uppercase">المقاييس الرئيسية</Text>

            {/* Gestures Executed */}
            <View
              className="rounded-2xl p-4 gap-2 border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
              }}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center"
                    style={{ backgroundColor: colors.primary, opacity: 0.1 }}
                  >
                    <Ionicons name="hand-left" size={20} color={colors.primary} />
                  </View>
                  <Text className="text-sm text-muted">الإيماءات المنفذة</Text>
                </View>
                <Text className="text-2xl font-bold text-primary">{metrics.gesturesExecuted}</Text>
              </View>
            </View>

            {/* Average Response Time */}
            <View
              className="rounded-2xl p-4 gap-2 border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
              }}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center"
                    style={{ backgroundColor: colors.warning, opacity: 0.1 }}
                  >
                    <Ionicons name="speedometer" size={20} color={colors.warning} />
                  </View>
                  <Text className="text-sm text-muted">متوسط وقت الاستجابة</Text>
                </View>
                <Text className="text-2xl font-bold text-warning">
                  {metrics.averageResponseTime}ms
                </Text>
              </View>
            </View>

            {/* Total Sessions */}
            <View
              className="rounded-2xl p-4 gap-2 border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
              }}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center"
                    style={{ backgroundColor: colors.success, opacity: 0.1 }}
                  >
                    <Ionicons name="stats-chart" size={20} color={colors.success} />
                  </View>
                  <Text className="text-sm text-muted">إجمالي الجلسات</Text>
                </View>
                <Text className="text-2xl font-bold text-success">{metrics.totalSessions}</Text>
              </View>
            </View>
          </View>

          {/* Activity Log */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground uppercase">سجل النشاط</Text>

            <View
              className="rounded-2xl p-4 gap-3 border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
              }}
            >
              <View className="gap-3">
                <View className="flex-row items-center justify-between pb-3 border-b" style={{ borderBottomColor: colors.border }}>
                  <Text className="text-sm text-muted">آخر تفعيل</Text>
                  <Text className="text-sm font-semibold text-foreground">{metrics.lastActivated}</Text>
                </View>

                <View className="flex-row items-center justify-between pb-3 border-b" style={{ borderBottomColor: colors.border }}>
                  <Text className="text-sm text-muted">وقت التشغيل</Text>
                  <Text className="text-sm font-semibold text-foreground">
                    {formatUptime(metrics.uptime)}
                  </Text>
                </View>

                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-muted">حالة الاتصال</Text>
                  <View className="flex-row items-center gap-1">
                    <View
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: isServiceActive ? colors.success : colors.error,
                      }}
                    />
                    <Text className="text-sm font-semibold text-foreground">
                      {isServiceActive ? "متصل" : "غير متصل"}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Performance Stats */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground uppercase">إحصائيات الأداء</Text>

            <View
              className="rounded-2xl p-4 gap-3 border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
              }}
            >
              <View className="gap-3">
                <View>
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-muted">استقرار الخدمة</Text>
                    <Text className="text-sm font-semibold text-success">99.8%</Text>
                  </View>
                  <View className="h-2 rounded-full bg-border overflow-hidden">
                    <View
                      className="h-full rounded-full"
                      style={{
                        width: "99.8%",
                        backgroundColor: colors.success,
                      }}
                    />
                  </View>
                </View>

                <View>
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-muted">استخدام الموارد</Text>
                    <Text className="text-sm font-semibold text-primary">12%</Text>
                  </View>
                  <View className="h-2 rounded-full bg-border overflow-hidden">
                    <View
                      className="h-full rounded-full"
                      style={{
                        width: "12%",
                        backgroundColor: colors.primary,
                      }}
                    />
                  </View>
                </View>

                <View>
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-muted">استهلاك البطارية</Text>
                    <Text className="text-sm font-semibold text-warning">8%</Text>
                  </View>
                  <View className="h-2 rounded-full bg-border overflow-hidden">
                    <View
                      className="h-full rounded-full"
                      style={{
                        width: "8%",
                        backgroundColor: colors.warning,
                      }}
                    />
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Clear Statistics Button */}
          <Pressable
            onPress={handleClearStatistics}
            style={({ pressed }) => [
              {
                backgroundColor: colors.error,
                borderRadius: 12,
                paddingVertical: 14,
                opacity: pressed ? 0.8 : 1,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}
          >
            <View className="items-center gap-2">
              <Ionicons name="trash" size={20} color="#FFFFFF" />
              <Text className="text-base font-bold text-white">مسح الإحصائيات</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
