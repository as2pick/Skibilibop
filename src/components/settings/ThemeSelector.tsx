import { useAppTheme } from "@/themes/ThemeContext";
import type { ThemeMode } from "@/types/theme";
import { Moon, Sun } from "lucide-react-native";
import type { ComponentType } from "react";
import { memo, useCallback } from "react";
import { Pressable, View } from "react-native";

import Text from "@/components/ui/Text";
import { useSettings } from "@/contexts/SettingsContext";
import { withAlpha } from "@/utils/colors";

type ThemeOptionId = ThemeMode;

type ThemeOptionConfig = {
    id: ThemeOptionId;
    label: string;
    Icon?: ComponentType<{
        size?: number;
        fill?: string;
        color?: string;
    }>;
    size?: number;
};

type ThemeOptionProps = ThemeOptionConfig & {
    selected: boolean;
    onSelect: (id: ThemeOptionId) => void;
    activeBackground: string;
    activeColor: string;
    idleColor: string;
};

const THEME_OPTIONS: ThemeOptionConfig[] = [
    {
        id: "light",
        label: "Light",
        size: 20,
        Icon: Sun,
    },
    {
        id: "system",
        label: "Système",
    },
    {
        id: "dark",
        label: "Dark",
        size: 20,
        Icon: Moon,
    },
];

const ThemeSelector = memo(function ThemeSelector() {
    const { colors, setMode, mode } = useAppTheme();
    const { updateSetting } = useSettings();
    const handleSelect = useCallback(
        (id: ThemeOptionId) => {
            setMode(id);
            updateSetting("theme", id);
        },
        [setMode, updateSetting]
    );

    const activeBackground = colors.brand.primary;

    return (
        <View
            style={{
                borderColor: withAlpha(colors.text.primary, 0.3),
                alignItems: "center",
                flexDirection: "row",
                gap: 16,
                borderWidth: 1,
                paddingVertical: 2,
                paddingHorizontal: 4,
                borderRadius: 50,
            }}
        >
            {THEME_OPTIONS.map((option) => (
                <ThemeOption
                    key={option.id}
                    {...option}
                    selected={mode === option.id}
                    onSelect={handleSelect}
                    activeBackground={activeBackground}
                    activeColor={colors.text.onBrand}
                    idleColor={colors.text.primary}
                />
            ))}
        </View>
    );
});

const ThemeOption = memo(function ThemeOption({
    id,
    label,
    Icon,
    size = 20,
    selected,
    onSelect,
    activeBackground,
    activeColor,
    idleColor,
}: ThemeOptionProps) {
    const handlePress = useCallback(() => onSelect(id), [onSelect, id]);

    return (
        <Pressable
            onPress={handlePress}
            style={[
                {
                    padding: 6,
                    borderRadius: 50,
                },
                selected && {
                    backgroundColor: activeBackground,
                },
            ]}
        >
            {Icon ? (
                <Icon
                    size={size}
                    fill={selected ? activeColor : idleColor}
                    color={selected ? activeColor : idleColor}
                />
            ) : (
                <Text
                    preset="control.sm"
                    weight="medium"
                    color={selected ? activeColor : idleColor}
                >
                    {label}
                </Text>
            )}
        </Pressable>
    );
});

export default ThemeSelector;
