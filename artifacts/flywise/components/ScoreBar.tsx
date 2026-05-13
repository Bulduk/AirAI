import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay } from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

interface ScoreBarProps {
  label: string;
  score: number;
  maxScore?: number;
  delay?: number;
  color?: string;
}

export function ScoreBar({ label, score, maxScore = 10, delay = 0, color }: ScoreBarProps) {
  const colors = useColors();
  const progress = useSharedValue(0);

  React.useEffect(() => {
    progress.value = withDelay(delay, withTiming(score / maxScore, { duration: 800 }));
  }, [score]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%` as any,
  }));

  const scoreColor = color ?? (score >= 8 ? "#22C55E" : score >= 6 ? "#F59E0B" : "#EF4444");

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
        <Text style={[styles.score, { color: scoreColor }]}>{score.toFixed(1)}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.secondary }]}>
        <Animated.View style={[styles.fill, barStyle, { backgroundColor: scoreColor }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 10 },
  labelRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  label: { fontSize: 13, fontFamily: "Inter_400Regular" },
  score: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  track: { height: 6, borderRadius: 3, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 3 },
});
