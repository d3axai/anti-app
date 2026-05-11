import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";
import { useAntiRecoil } from "@/lib/anti-recoil-context";
import * as Haptics from "expo-haptics";

interface ServiceStatusBarProps {
  onPress?: () => void;
}

export function ServiceStatusBar({ onPress }: ServiceStatusBarProps) {
  const colors = useColors();
  const { isServiceActive, strength } = useAntiRecoil();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        {
          backgroundColor: isServiceActive ? colors.success : colors.error,
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
      className="px-4 py-2 rounded-full flex-row items-center gap-2"
    >
      <View
        className="w-2 h-2 rounded-full"
        style={{
          backgroundColor: "#FFFFFF",
        }}
      />
      <Text className="text-xs font-semibold text-white">
        {isServiceActive ? `نشطة • ${strength}%` : "معطلة"}
      </Text>
      <Ionicons
        name={isServiceActive ? "checkmark-circle" : "close-circle"}
        size={14}
        color="#FFFFFF"
      />
    </Pressable>
  );
}
