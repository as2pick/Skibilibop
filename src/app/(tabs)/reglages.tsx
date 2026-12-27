import { Section, Text } from "@/components";
import ThemeSelector from "@/components/settings/ThemeSelector";
import { useAppTheme } from "@/themes/ThemeContext";
import { withAlpha } from "@/utils/colors";
import { exportCsv, pickCsv } from "@/utils/file";
import { File, Sun } from "lucide-react-native";
import { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Group {
    title: string;
    items: Item[];
}

interface Item {
    label: string;
    icon: ReactNode;
    onPress?: () => void;
    children?: ReactNode;
}

const ICON_SIZE = 18;
const ICON_BADGE_SIZE = 32;
const RADIUS_INT = 6;
const RADIUS_EXT = 18;

function IconBadge({ children }: { children: ReactNode }) {
    const { colors } = useAppTheme();
    return (
        <View
            style={[
                styles.iconBadge,
                { backgroundColor: withAlpha(colors.text.primary, 0.08) },
            ]}
        >
            {children}
        </View>
    );
}

export default function Reglages() {
    const { colors } = useAppTheme();

    const groups: Group[] = [
        {
            title: "Apparence",
            items: [
                {
                    label: "Thème",
                    icon: <Sun color={colors.text.primary} size={ICON_SIZE} />,
                    children: <ThemeSelector />,
                },
            ],
        },
        {
            title: "Données",
            items: [
                {
                    label: "Importer un fichier CSV",
                    icon: <File color={colors.text.primary} size={ICON_SIZE} />,
                    onPress: () => pickCsv(),
                },
                {
                    label: "Exporter en CSV",
                    icon: <File color={colors.text.primary} size={ICON_SIZE} />,
                    onPress: () => exportCsv(),
                },
            ],
        },
    ];

    return (
        <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.header}>
                    <Text preset="heading.page">Réglages</Text>
                </View>

                <View style={styles.groups}>
                    {groups.map((group) => (
                        <View key={group.title} style={styles.group}>
                            <View style={styles.groupTitle}>
                                <Text
                                    preset="heading.section"
                                    color={withAlpha(colors.text.primary, 0.55)}
                                >
                                    {group.title}
                                </Text>
                            </View>

                            <View style={styles.items}>
                                {group.items.map(
                                    ({ label, icon, onPress, children }, index) => (
                                        <Section
                                            key={label}
                                            label={label}
                                            icon={<IconBadge>{icon}</IconBadge>}
                                            onPress={onPress}
                                            disabled={!onPress}
                                            index={index}
                                            totalLength={group.items.length}
                                            radiusExt={RADIUS_EXT}
                                            radiusInt={RADIUS_INT}
                                        >
                                            {children}
                                        </Section>
                                    )
                                )}
                            </View>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    content: {
        paddingHorizontal: 16,
        paddingBottom: 32,
    },
    header: {
        paddingTop: 12,
        paddingBottom: 28,
    },
    groups: {
        gap: 28,
    },
    group: {
        gap: 10,
    },
    groupTitle: {
        paddingHorizontal: 6,
    },
    items: {
        gap: 3,
    },
    iconBadge: {
        width: ICON_BADGE_SIZE,
        height: ICON_BADGE_SIZE,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
});

