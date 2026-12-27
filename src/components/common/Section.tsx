import { type ReactNode } from "react";

import { useAppTheme } from "@/themes/ThemeContext";
import dynamicBorderRadius from "@/utils/borderRadius";
import { withAlpha } from "@/utils/colors";
import { Pressable, View } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";
import Text from "../ui/Text";

interface SectionProps {
    disabled?: boolean;
    onPress?: () => void;

    index?: number;
    totalLength?: number;

    radiusExt?: number;
    radiusInt?: number;

    backgroundColor?: string;
    textColor?: string;

    label?: string;
    subtitle?: string;

    icon?: ReactNode;
    children?: ReactNode;

    height?: number;
}

export default function Section({
    disabled = false,
    onPress,
    index = 0,
    totalLength = 0,
    radiusExt = 12,
    backgroundColor,
    textColor,
    radiusInt = 5,
    label,
    subtitle,
    icon,
    height = 54,
    children,
}: SectionProps) {
    const { colors } = useAppTheme();
    const opacity = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));
    return (
        <Animated.View style={animatedStyle}>
            <Pressable
                onPress={onPress}
                disabled={disabled}
                onPressIn={() => {
                    if (!disabled) {
                        opacity.value = withTiming(0.65, { duration: 90 });
                    }
                }}
                onPressOut={() => {
                    opacity.value = withTiming(1, { duration: 180 });
                }}
                style={{
                    backgroundColor: backgroundColor ?? colors.surface.default,
                    minHeight: height,
                    paddingHorizontal: 14,
                    paddingVertical: subtitle ? 8 : 0,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    ...dynamicBorderRadius(index, totalLength, radiusInt, radiusExt),
                }}
            >
                <View
                    style={{
                        flex: 1,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12,
                    }}
                >
                    {icon}

                    <View style={{ flex: 1 }}>
                        <Text preset="cardTitle.md" color={textColor}>
                            {label}
                        </Text>

                        {subtitle ? (
                            <Text
                                preset="body.md"
                                color={withAlpha(
                                    textColor ?? colors.text.primary,
                                    textColor ? 0.75 : 0.5
                                )}
                            >
                                {subtitle}
                            </Text>
                        ) : null}
                    </View>
                </View>

                {children}
            </Pressable>
        </Animated.View>
    );
}

