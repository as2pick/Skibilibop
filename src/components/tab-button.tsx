import { useAppTheme } from "@/themes/ThemeContext";
import { TabTriggerSlotProps } from "expo-router/ui";
import { SymbolView, SymbolViewProps } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";
import Text from "./ui/Text";

type Props = TabTriggerSlotProps & {
  label: string;
  icon: SymbolViewProps["name"];
};

export function TabButton({ label, icon, isFocused, ...props }: Props) {
  const { colors } = useAppTheme();
  return (
    <Pressable {...props} style={s.button}>
      <View
        style={[
          s.pill,
          isFocused && { backgroundColor: colors.surface.raised },
        ]}
      >
        <SymbolView name={icon} tintColor={colors.text.primary} size={24} />
      </View>
      <Text preset="control.xs" weight={isFocused ? "bold" : "regular"}>
        {label}
      </Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  button: { flex: 1, alignItems: "center", gap: 2 },
  pill: {
    width: 56,
    height: 32,
    borderRadius: 16,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  label: { fontSize: 12, color: "#1F1F1F" },
});
