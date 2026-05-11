import { View, Text } from "react-native";
import { useColors } from "@/hooks/use-colors";

interface ProgressBarProps {
  progress: number; // 0-100
  color?: string;
  height?: number;
  showLabel?: boolean;
}

export function ProgressBar({
  progress,
  color,
  height = 8,
  showLabel = false,
}: ProgressBarProps) {
  const colors = useColors();
  const displayColor = color || colors.primary;
  const normalizedProgress = Math.min(100, Math.max(0, progress));

  return (
    <View className="gap-2">
      <View
        className="rounded-full overflow-hidden"
        style={{
          height,
          backgroundColor: colors.border,
        }}
      >
        <View
          style={{
            height: "100%",
            width: `${normalizedProgress}%`,
            backgroundColor: displayColor,
            borderRadius: height / 2,
          }}
        />
      </View>
      {showLabel && (
        <View className="flex-row items-center justify-between">
          <View />
          <Text className="text-xs font-semibold" style={{ color: displayColor }}>
            {Math.round(normalizedProgress)}%
          </Text>
        </View>
      )}
    </View>
  );
}
