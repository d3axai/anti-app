import { View, Text } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { Ionicons } from "@expo/vector-icons";

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
}

export function StatCard({ icon, label, value, unit, color }: StatCardProps) {
  const colors = useColors();
  const displayColor = color || colors.primary;

  return (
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
            style={{ backgroundColor: displayColor, opacity: 0.1 }}
          >
            <Ionicons name={icon as any} size={20} color={displayColor} />
          </View>
          <Text className="text-sm text-muted">{label}</Text>
        </View>
        <View className="flex-row items-baseline gap-1">
          <Text className="text-2xl font-bold" style={{ color: displayColor }}>
            {value}
          </Text>
          {unit && (
            <Text className="text-xs text-muted">{unit}</Text>
          )}
        </View>
      </View>
    </View>
  );
}
