import { View, Text, TextInput, TouchableOpacity, Pressable, Alert } from "react-native";
import { useState, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as SecureStore from "expo-secure-store";
import { useRouter } from "expo-router";

export default function LoginScreen() {
  const colors = useColors();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    checkFirstTime();
  }, []);

  const checkFirstTime = async () => {
    try {
      const hasPassword = await SecureStore.getItemAsync("app_password");
      setIsFirstTime(!hasPassword);
    } catch (error) {
      console.error("Error checking first time:", error);
    }
  };

  const handleSetPassword = async () => {
    if (!password || !confirmPassword) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("خطأ", "يرجى ملء جميع الحقول");
      return;
    }

    if (password !== confirmPassword) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("خطأ", "كلمات المرور غير متطابقة");
      return;
    }

    if (password.length < 6) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("خطأ", "يجب أن تكون كلمة المرور 6 أحرف على الأقل");
      return;
    }

    try {
      setLoading(true);
      // Hash password (simple hash for demo, use bcrypt in production)
      const hashedPassword = await hashPassword(password);
      await SecureStore.setItemAsync("app_password", hashedPassword);
      await SecureStore.setItemAsync("auth_token", generateToken());

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(tabs)");
    } catch (error) {
      console.error("Error setting password:", error);
      Alert.alert("خطأ", "حدث خطأ أثناء حفظ كلمة المرور");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!password) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("خطأ", "يرجى إدخال كلمة المرور");
      return;
    }

    try {
      setLoading(true);
      const storedPassword = await SecureStore.getItemAsync("app_password");

      if (!storedPassword) {
        Alert.alert("خطأ", "لم يتم العثور على كلمة مرور");
        return;
      }

      const hashedPassword = await hashPassword(password);

      if (hashedPassword === storedPassword) {
        await SecureStore.setItemAsync("auth_token", generateToken());
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace("/(tabs)");
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert("خطأ", "كلمة المرور غير صحيحة");
      }
    } catch (error) {
      console.error("Error during login:", error);
      Alert.alert("خطأ", "حدث خطأ أثناء تسجيل الدخول");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-6 justify-center">
      <View className="gap-6">
        {/* Header */}
        <View className="items-center gap-2">
          <View
            className="w-16 h-16 rounded-full items-center justify-center"
            style={{ backgroundColor: colors.primary, opacity: 0.1 }}
          >
            <Ionicons name="lock-closed" size={32} color={colors.primary} />
          </View>
          <Text className="text-2xl font-bold text-foreground">
            {isFirstTime ? "إنشاء كلمة مرور" : "تسجيل الدخول"}
          </Text>
          <Text className="text-sm text-muted text-center">
            {isFirstTime
              ? "قم بإنشاء كلمة مرور قوية لحماية التطبيق"
              : "أدخل كلمة المرور للوصول إلى التطبيق"}
          </Text>
        </View>

        {/* Password Input */}
        <View className="gap-2">
          <Text className="text-sm font-semibold text-foreground">كلمة المرور</Text>
          <View
            className="flex-row items-center border rounded-lg px-4 py-3"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.surface,
            }}
          >
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholder="أدخل كلمة المرور"
              placeholderTextColor={colors.muted}
              className="flex-1 text-foreground"
              editable={!loading}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? "eye" : "eye-off"}
                size={20}
                color={colors.muted}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Confirm Password Input (First Time Only) */}
        {isFirstTime && (
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">تأكيد كلمة المرور</Text>
            <View
              className="flex-row items-center border rounded-lg px-4 py-3"
              style={{
                borderColor: colors.border,
                backgroundColor: colors.surface,
              }}
            >
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                placeholder="أعد إدخال كلمة المرور"
                placeholderTextColor={colors.muted}
                className="flex-1 text-foreground"
                editable={!loading}
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Ionicons
                  name={showConfirmPassword ? "eye" : "eye-off"}
                  size={20}
                  color={colors.muted}
                />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Requirements (First Time) */}
        {isFirstTime && (
          <View
            className="rounded-lg p-3 gap-2"
            style={{
              backgroundColor: colors.background,
              borderColor: colors.border,
              borderWidth: 1,
            }}
          >
            <Text className="text-xs font-semibold text-muted">متطلبات كلمة المرور:</Text>
            <Text className="text-xs text-muted">• 6 أحرف على الأقل</Text>
            <Text className="text-xs text-muted">• استخدم أحرف وأرقام</Text>
            <Text className="text-xs text-muted">• تجنب كلمات شهيرة</Text>
          </View>
        )}

        {/* Login Button */}
        <Pressable
          onPress={isFirstTime ? handleSetPassword : handleLogin}
          disabled={loading}
          style={({ pressed }) => [
            {
              backgroundColor: colors.primary,
              borderRadius: 12,
              paddingVertical: 14,
              opacity: pressed || loading ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
        >
          <Text className="text-center font-bold text-white">
            {loading
              ? "جاري المعالجة..."
              : isFirstTime
                ? "إنشاء كلمة المرور"
                : "تسجيل الدخول"}
          </Text>
        </Pressable>

        {/* Security Info */}
        <View
          className="rounded-lg p-3 gap-2"
          style={{
            backgroundColor: colors.success,
            opacity: 0.1,
          }}
        >
          <View className="flex-row items-center gap-2">
            <Ionicons name="shield-checkmark" size={16} color={colors.success} />
            <Text className="text-xs font-semibold text-success">تشفير آمن</Text>
          </View>
          <Text className="text-xs text-success">
            كلمة المرور محفوظة بشكل آمن وتم تشفيرها
          </Text>
        </View>
      </View>
    </ScreenContainer>
  );
}

/**
 * Simple password hashing (for demo - use bcrypt in production)
 */
async function hashPassword(password: string): Promise<string> {
  // In production, use a proper hashing library like bcrypt
  // This is just a simple example
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Generate authentication token
 */
function generateToken(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  return `token_${timestamp}_${random}`;
}
