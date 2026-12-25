import { useAppTheme } from "@/themes/ThemeContext";
import {
    fontWeightMap,
    typography,
    type FontWeight,
    type TypographyPreset,
} from "@/themes/tokens";

import {
    Text as RNText,
    StyleSheet,
    type TextProps as RNTextProps,
    type TextStyle,
} from "react-native";

export interface TextProps extends Omit<RNTextProps, "style"> {
    preset?: TypographyPreset;
    weight?: FontWeight;
    size?: number;
    color?: string;
    align?: TextStyle["textAlign"];
    decoration?: TextStyle["textDecorationLine"];
    oneLine?: boolean;
    style?: TextStyle;
}

export default function Text({
    preset = "body.md",
    weight,
    size,
    color,
    align,
    decoration,
    oneLine,
    style,
    children,
    ...props
}: TextProps) {
    const { colors } = useAppTheme();

    const typographyStyle = typography[preset] ?? typography["body.md"];

    return (
        <RNText
            {...props}
            numberOfLines={oneLine ? 1 : props.numberOfLines}
            ellipsizeMode={oneLine ? "tail" : props.ellipsizeMode}
            style={[
                styles.default,
                {
                    fontSize: size ?? typographyStyle.fontSize,
                    lineHeight: size ? size * 1.2 : typographyStyle.lineHeight,
                    fontWeight: fontWeightMap[weight ?? typographyStyle.weight],
                    color: color ?? colors.text.primary,
                    textAlign: align,
                    textDecorationLine: decoration,
                },
                style,
            ]}
        >
            {children}
        </RNText>
    );
}

const styles = StyleSheet.create({
    default: {
        includeFontPadding: false,
    },
});
