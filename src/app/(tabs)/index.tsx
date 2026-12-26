import RecordingControls from "@/components/recording/RecordingControls";
import SkiMap from "@/components/SkiMap";
import CurrentWay from "@/components/stats/CurrentWay";
import SkiStats from "@/components/stats/SkiStats";
import Speeds from "@/components/stats/Speeds";
import { useRecording } from "@/hooks/useRecording";
import { useStats } from "@/hooks/useStats";
import { useAppTheme } from "@/themes/ThemeContext";
import { withAlpha } from "@/utils/colors";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { StyleSheet, View } from "react-native";
export default function Index() {
    const { colors } = useAppTheme();
    const stats = useStats();
    const { status, start, pause, stop } = useRecording();
    return (
        <View style={s.screen}>
            <SkiMap />
            <BottomSheet
                snapPoints={["33%", "60%"]}
                index={0}
                enableDynamicSizing={false}
                backgroundStyle={{
                    backgroundColor: colors.surface.default,
                    borderRadius: 28,
                }}
                handleIndicatorStyle={{
                    backgroundColor: withAlpha(colors.text.primary, 0.35),
                }}
            >
                <BottomSheetView style={s.content}>
                    {stats && (
                        <>
                            <View style={{ gap: 14 }}>
                                <Speeds stats={stats} />
                                <CurrentWay stats={stats} />
                                <SkiStats stats={stats} />
                            </View>
                        </>
                    )}
                    <RecordingControls
                        status={status}
                        start={start}
                        pause={pause}
                        stop={stop}
                    />
                </BottomSheetView>
            </BottomSheet>
        </View>
    );
}

const s = StyleSheet.create({
    screen: { flex: 1 },
    content: {
        paddingHorizontal: 24,
        gap: 8,
    },
});

