import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { ScoreBar } from "./ScoreBar";

interface AirlineScoreCardProps {
  code: string;
  name: string;
  overallScore: number;
  comfortScore: number;
  safetyScore: number;
  valueScore: number;
  onPress?: () => void;
}

function ScoreCircle({ score, size = 56 }: { score: number; size?: number }) {
  const color = score >= 8 ? "#22C55E" : score >= 6 ? "#F59E0B" : "#EF4444";
  return (
    <View style={[styles.scoreCircle, { width: size, height: size, borderRadius: size / 2, borderColor: color + "40", backgroundColor: color + "15" }]}>
      <Text style={[styles.scoreCircleText, { color, fontSize: size * 0.3 }]}>{score.toFixed(1)}</Text>
    </View>
  );
}

export function AirlineScoreCard({ code, name, overallScore, comfortScore, safetyScore, valueScore, onPress }: AirlineScoreCardProps) {
  const colors = useColors();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.9 : 1 }]}
    >
      <View style={styles.header}>
        <View style={[styles.codeBadge, { backgroundColor: colors.primary + "20" }]}>
          <Text style={[styles.code, { color: colors.primary }]}>{code}</Text>
        </View>
        <View style={styles.nameContainer}>
          <Text style={[styles.name, { color: colors.foreground }]}>{name}</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>AI Intelligence Score</Text>
        </View>
        <ScoreCircle score={overallScore} />
      </View>

      <View style={styles.scores}>
        <ScoreBar label="Comfort" score={comfortScore} delay={0} />
        <ScoreBar label="Safety" score={safetyScore} delay={100} color="#22C55E" />
        <ScoreBar label="Value" score={valueScore} delay={200} color="#F59E0B" />
      </View>

      {onPress && (
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <Text style={[styles.viewMore, { color: colors.primary }]}>Full AI Analysis</Text>
          <Feather name="chevron-right" size={14} color={colors.primary} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 10, borderWidth: 1 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  codeBadge: { width: 44, height: 44, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 12 },
  code: { fontSize: 14, fontFamily: "Inter_700Bold" },
  nameContainer: { flex: 1 },
  name: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  subtitle: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  scoreCircle: { alignItems: "center", justifyContent: "center", borderWidth: 2 },
  scoreCircleText: { fontFamily: "Inter_700Bold" },
  scores: { gap: 2 },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", paddingTop: 10, borderTopWidth: 1, marginTop: 8 },
  viewMore: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginRight: 4 },
});
