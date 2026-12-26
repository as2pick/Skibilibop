import { Pause, Play, Square } from "lucide-react-native";
import { Pressable, View, ViewStyle } from "react-native";

import Text from "@/components/ui/Text";
import type { Status } from "@/hooks/useRecording";
import { useAppTheme } from "@/themes/ThemeContext";

type Props = {
    status: Status;
    start: () => void;
    pause: () => void;
    stop: () => void;
};

const button: ViewStyle = {
    flex: 1,
    minHeight: 52,
    borderRadius: 26,
    borderWidth: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
};

export default function RecordingControls({ status, start, pause, stop }: Props) {
    const { colors } = useAppTheme();
    const recording = status === "recording";
    const Icon = recording ? Pause : Play;
    const label = recording
        ? "Pause"
        : status === "paused"
          ? "Reprendre"
          : "Démarrer";

    return (
        <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable
                onPress={recording ? pause : start}
                style={[
                    button,
                    {
                        backgroundColor: colors.brand.primary,
                        borderColor: colors.brand.primary,
                    },
                ]}
            >
                <Icon size={20} fill={colors.text.onBrand} stroke={"transparent"} />
                <Text preset="control.md" color={colors.text.onBrand}>
                    {label}
                </Text>
            </Pressable>

            {status !== "idle" && (
                <Pressable
                    onPress={stop}
                    style={[button, { borderColor: colors.state.warning }]}
                >
                    <Square
                        size={18}
                        stroke={"transparent"}
                        fill={colors.state.warning}
                    />
                    <Text preset="control.md" color={colors.state.warning}>
                        Terminer
                    </Text>
                </Pressable>
            )}
        </View>
    );
}
