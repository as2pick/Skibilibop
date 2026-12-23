import { Section, Switch, Text } from "@/components";
import { memo, useCallback } from "react";
import { Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Profil() {
  const apparenceSection = [
    {
      name: "",
    },
  ];

  return (
    <SafeAreaView
      style={{
        flex: 1,
        gap: 3,
      }}
    >
      <Section
        index={0}
        totalLength={4}
        label="Bonjour"
        subtitle="Hello"
      ></Section>
      <Section index={1} totalLength={4} label="Bonjour">
        <Switch value={true} onValueChange={() => console.log("hello there")} />
      </Section>
      <Section index={2} totalLength={4} label="Bonjour"></Section>
      <Section index={3} totalLength={4} label="Bonjour"></Section>
    </SafeAreaView>
  );
}

const ThemeSelector = memo(function ThemeSelector() {
  const { colors } = useTheme();

  const value = useThemeStore((state) =>
    state.followSystem ? "system" : state.themeMode,
  );
  const setThemeMode = useThemeStore((state) => state.setThemeMode);
  const setFollowSystem = useThemeStore((state) => state.setFollowSystem);

  const handleSelect = useCallback(
    (id) => {
      if (id === "system") {
        setFollowSystem(true);
      } else {
        setFollowSystem(false);
        setThemeMode(id);
      }
    },
    [setFollowSystem, setThemeMode],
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
          selected={value === option.id}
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
  size,
  selected,
  onSelect,
  activeBackground,
  activeColor,
  idleColor,
}) {
  const handlePress = useCallback(() => onSelect(id), [onSelect, id]);

  return (
    <Pressable
      onPress={handlePress}
      style={[
        {
          padding: 6,
          borderRadius: 50,
        },
        selected && { backgroundColor: activeBackground },
      ]}
    >
      {Icon ? (
        <Icon size={size} fill={selected ? activeColor : idleColor} />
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
