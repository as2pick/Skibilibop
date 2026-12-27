import { Trash2 } from "lucide-react-native";
import { ReactNode, RefObject, useRef } from "react";
import { Pressable, View } from "react-native";
import ReanimatedSwipeable, {
    SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, {
    Extrapolation,
    interpolate,
    SharedValue,
    useAnimatedStyle,
    useSharedValue,
} from "react-native-reanimated";

const ACTION = 72;
const GAP = 4;

type ActionProps = {
    translation: SharedValue<number>;
    onPress: () => void;
};

function DeleteAction({ translation, onPress }: ActionProps) {
    const button = useAnimatedStyle(() => ({
        width: Math.max(0, translation.get() - GAP),
        opacity: interpolate(
            translation.get(),
            [0, 24],
            [0, 1],
            Extrapolation.CLAMP
        ),
    }));

    const content = useAnimatedStyle(() => ({
        opacity: interpolate(
            translation.get(),
            [32, 64],
            [0, 1],
            Extrapolation.CLAMP
        ),
        transform: [
            {
                scale: interpolate(
                    translation.get(),
                    [40, ACTION],
                    [0.6, 1],
                    Extrapolation.CLAMP
                ),
            },
        ],
    }));

    return (
        <View style={{ width: ACTION }}>
            <Animated.View
                style={[
                    {
                        position: "absolute",
                        top: 0,
                        bottom: 0,
                        left: 0,
                        borderRadius: 16,
                        overflow: "hidden",
                        backgroundColor: "#D32F2F",
                    },
                    button,
                ]}
            >
                <Pressable
                    onPress={onPress}
                    android_ripple={{ color: "rgba(255,255,255,0.3)" }}
                    style={{
                        flex: 1,
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <Animated.View style={[{ alignItems: "center" }, content]}>
                        <Trash2 size={28} color="#FFFFFF" />
                    </Animated.View>
                </Pressable>
            </Animated.View>
        </View>
    );
}

type Props = {
    enabled: boolean;
    openRow: RefObject<SwipeableMethods | null>;
    onDelete: (close: () => void) => void;
    children: ReactNode;
};

export default function SwipeToDelete({
    enabled,
    openRow,
    onDelete,
    children,
}: Props) {
    const row = useRef<SwipeableMethods>(null);
    const drag = useSharedValue(0);

    return (
        <ReanimatedSwipeable
            ref={row}
            enabled={enabled}
            friction={1.5}
            leftThreshold={ACTION / 2}
            overshootFriction={6}
            onSwipeableWillOpen={() => {
                if (openRow.current !== row.current) openRow.current?.close();
                openRow.current = row.current;
            }}
            renderLeftActions={(_progress, translation, swipeable) => (
                <DeleteAction
                    translation={translation}
                    onPress={() => onDelete(swipeable.close)}
                />
            )}
        >
            {children}
        </ReanimatedSwipeable>
    );
}

