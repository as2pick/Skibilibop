import { Text } from "@/components";
import { useAppTheme } from "@/themes/ThemeContext";
import { Pressable, View } from "react-native";

export default function Historique() {
  const { mode, toggleTheme } = useAppTheme();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text>Historique ! {mode}</Text>
      <Pressable onPress={() => toggleTheme()}>
        <Text>COUCOU LES LOULOUS</Text>
      </Pressable>
    </View>
  );
}
