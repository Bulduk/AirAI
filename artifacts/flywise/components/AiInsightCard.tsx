import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { ScoreBar } from "./ScoreBar";

interface AiScore {
  comfort: number;
  safety: number;
  value: number;
  overall: number;
  delayRisk: string;
  baggageWarning: string | null;
  hiddenFeeWarning: string | null;
  explanation: string;
}

interface AiInsightCardProps {
  scores: AiScore;
  flightNumber?: string;
}

export function AiInsightCard({ scores, flightNumber }: AiInsightCardProps) {
  const colors = useColors();

  const riskColor = scores.delayRisk === "low" ? "#22C55E" : scores.delayRisk === "medium" ? "#F59E0B" : "#EF4444";

  return (
    <View style={[styles.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
      <View style={styles.header}>
        <LinearGradient colors={["#4F8EF7", "#7B5CF6"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.aiLabel}>
          <Feather name="cpu" size={11} color="#fff" />
          <Text style={styles.aiLabelText}>AI ANALYSIS</Text>
        </LinearGradient>
        {flightNumber && (
          <Text style={[styles.flightNum, { color: colors.mutedForeground }]}>{flightNumber}</Text>
        )}
      </View>

      <Text style={[styles.explanation, { color: colors.foreground }]}>{scores.explanation}</Text>

      <View style={styles.scores}>
        <ScoreBar label="Comfort" score={scores.comfort} delay={0} />
        <ScoreBar label="Safety" score={scores.safety} delay={100} color="#22C55E" />
        <ScoreBar label="Value" score={scores.value} delay={200} color="#F59E0B" />
      </View>

      <View style={styles.badges}>
        <View style={[styles.badge, { backgroundColor: riskColor + "20", borderColor: riskColor + "40" }]}>
          <View style={[styles.dot, { backgroundColor: riskColor }]} />
          <Text style={[styles.badgeText, { color: riskColor }]}>
            {scores.delayRisk.charAt(0).toUpperCase() + scores.delayRisk.slice(1)} delay risk
          </Text>
        </View>

        {scores.baggageWarning && (
          <View style={[styles.badge, { backgroundColor: "#F59E0B20", borderColor: "#F59E0B40" }]}>
            <Feather name="alert-circle" size={11} color="#F59E0B" />
            <Text style={[styles.badgeText, { color: "#F59E0B", marginLeft: 3 }]}>{scores.baggageWarning}</Text>
          </View>
        )}

        {scores.hiddenFeeWarning && (
          <View style={[styles.badge, { backgroundColor: "#EF444420", borderColor: "#EF444440" }]}>
            <Feather name="dollar-sign" size={11} color="#EF4444" />
            <Text style={[styles.badgeText, { color: "#EF4444", marginLeft: 3 }]}>{scores.hiddenFeeWarning}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 10 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  aiLabel: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, gap: 5 },
  aiLabelText: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  flightNum: { fontSize: 12, fontFamily: "Inter_400Regular" },
  explanation: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20, marginBottom: 14 },
  scores: { marginBottom: 12 },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  badge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 4 },
  badgeText: { fontSize: 11, fontFamily: "Inter_500Medium" },
});
