import { TabTriggerSlotProps } from "expo-router/ui";
import { SymbolView, SymbolViewProps } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = TabTriggerSlotProps & {
  label: string;
  icon: SymbolViewProps["name"];
};

export function TabButton({ label, icon, isFocused, ...props }: Props) {
  return (
    <Pressable {...props} style={s.button}>
      <View style={[s.pill, isFocused && s.active]}>
        <SymbolView name={icon} tintColor="#1F1F1F" size={24} />
      </View>
      <Text style={[s.label, isFocused && { fontWeight: "700" }]}>{label}</Text>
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
  active: { backgroundColor: "#C2E7FF" },
  label: { fontSize: 12, color: "#1F1F1F" },
});
