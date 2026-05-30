import React from "react";
import { View, Text, ViewStyle } from "react-native";
import Svg, { Path, G, Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import { useColors } from "@/hooks/use-colors";

interface MonterraLogoProps {
  size?: number;
  variant?: "full" | "mark" | "wordmark";
  colorOverride?: string;
  style?: ViewStyle;
}

/** Monterra wordmark glyph — stylized M with mountain peak */
export function MonterraLogo({ size = 40, variant = "full", colorOverride, style }: MonterraLogoProps) {
  const colors = useColors();
  const primaryColor = colorOverride ?? colors.primary;
  const goldColor = colorOverride ? colorOverride : colors.gold;

  if (variant === "mark") {
    // Mountain peak mark only
    return (
      <View style={[{ width: size, height: size }, style]}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            <LinearGradient id="mGrad" x1="0" y1="100" x2="100" y2="0" gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={primaryColor} />
              <Stop offset="1" stopColor={goldColor} />
            </LinearGradient>
          </Defs>
          {/* Mountain / M mark */}
          <Path
            d="M10 80 L30 35 L50 60 L70 35 L90 80 Z"
            fill="url(#mGrad)"
          />
          {/* Peak accent line */}
          <Path
            d="M50 60 L50 15"
            stroke={goldColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Base line */}
          <Path
            d="M5 80 L95 80"
            stroke={goldColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity={0.4}
          />
        </Svg>
      </View>
    );
  }

  if (variant === "wordmark") {
    return (
      <View style={[{ alignItems: "center" }, style]}>
        <Text
          style={{
            fontSize: size * 0.5,
            fontWeight: "800",
            color: primaryColor,
            letterSpacing: size * 0.06,
            textTransform: "uppercase",
          }}
        >
          MONTERRA
        </Text>
      </View>
    );
  }

  // Full: mark + wordmark stacked
  return (
    <View style={[{ alignItems: "center", gap: 4 }, style]}>
      <Svg width={size} height={size * 0.8} viewBox="0 0 120 80">
        <Defs>
          <LinearGradient id="mGrad2" x1="0" y1="80" x2="120" y2="0" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={primaryColor} />
            <Stop offset="1" stopColor={goldColor} />
          </LinearGradient>
        </Defs>
        {/* Mountain M mark */}
        <Path
          d="M10 70 L32 24 L60 52 L88 24 L110 70 Z"
          fill="url(#mGrad2)"
        />
        <Path
          d="M60 52 L60 8"
          stroke={goldColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <Path
          d="M5 70 L115 70"
          stroke={goldColor}
          strokeWidth="2"
          strokeLinecap="round"
          opacity={0.35}
        />
      </Svg>
      <Text
        style={{
          fontSize: size * 0.28,
          fontWeight: "800",
          color: primaryColor,
          letterSpacing: size * 0.07,
          textTransform: "uppercase",
        }}
      >
        MONTERRA
      </Text>
      <Text
        style={{
          fontSize: size * 0.1,
          fontWeight: "500",
          color: goldColor,
          letterSpacing: size * 0.04,
          textTransform: "uppercase",
          opacity: 0.8,
        }}
      >
        Custódia Patrimonial
      </Text>
    </View>
  );
}

/** Compact horizontal logo for headers */
export function MonterraLogotype({ size = 32, color }: { size?: number; color?: string }) {
  const colors = useColors();
  const c = color ?? colors.primary;
  const g = color ?? colors.gold;

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path d="M10 80 L30 35 L50 60 L70 35 L90 80 Z" fill={c} />
        <Path d="M50 60 L50 15" stroke={g} strokeWidth="3.5" strokeLinecap="round" />
        <Path d="M5 80 L95 80" stroke={g} strokeWidth="2.5" strokeLinecap="round" opacity={0.4} />
      </Svg>
      <Text
        style={{
          fontSize: size * 0.56,
          fontWeight: "800",
          color: c,
          letterSpacing: 2,
          textTransform: "uppercase",
        }}
      >
        MONTERRA
      </Text>
    </View>
  );
}
