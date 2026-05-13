import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/hooks/useColors";
import { ScoreBar } from "@/components/ScoreBar";
import { useGetAirline } from "@workspace/api-client-react";

interface InsightSectionProps {
  title: string;
  content: string;
  icon: string;
}

function InsightSection({ title, content, icon }: InsightSectionProps) {
  const colors = useColors();
  return (
    <View style={[styles.insightCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.insightHeader}>
        <View style={[styles.insightIcon, { backgroundColor: colors.primary + "20" }]}>
          <Feather name={icon as any} size={14} color={colors.primary} />
        </View>
        <Text style={[styles.insightTitle, { color: colors.foreground }]}>{title}</Text>
      </View>
      <Text style={[styles.insightContent, { color: colors.mutedForeground }]}>{content}</Text>
    </View>
  );
}

export default function AirlineDetailScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { data: airline, isLoading, isError } = useGetAirline(code ?? "", {
    query: { enabled: !!code },
  });

  if (isLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>Generating AI analysis...</Text>
      </View>
    );
  }

  if (isError || !airline) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <Feather name="alert-circle" size={40} color={colors.destructive} />
        <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>Failed to load airline data</Text>
        <Pressable onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.primary }]}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const overallScore = airline.overallScore ?? 0;
  const scoreColor = overallScore >= 8 ? "#22C55E" : overallScore >= 6 ? "#F59E0B" : "#EF4444";

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <LinearGradient
        colors={["#0F1E3D", "#070B14"]}
        style={[styles.header, { paddingTop: insets.top + 16 }]}
      >
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>

        <View style={[styles.airlineLogo, { backgroundColor: colors.primary + "25" }]}>
          <Text style={[styles.airlineCodeLarge, { color: colors.primary }]}>{airline.code}</Text>
        </View>
        <Text style={styles.airlineName}>{airline.name}</Text>

        <View style={[styles.overallScore, { borderColor: scoreColor + "50" }]}>
          <Text style={[styles.overallScoreNumber, { color: scoreColor }]}>{overallScore.toFixed(1)}</Text>
          <Text style={styles.overallScoreLabel}>Overall</Text>
        </View>
      </LinearGradient>

      {/* Score Breakdown */}
      <View style={[styles.scoreCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.aiLabelRow}>
          <LinearGradient colors={[colors.primary, colors.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.aiLabel}>
            <Feather name="cpu" size={11} color="#fff" />
            <Text style={styles.aiLabelText}>AI INTELLIGENCE</Text>
          </LinearGradient>
        </View>

        <Text style={[styles.aiSummary, { color: colors.foreground }]}>{airline.aiSummary}</Text>

        <View style={styles.scores}>
          <ScoreBar label="Comfort" score={airline.comfortScore ?? 0} delay={0} />
          <ScoreBar label="Safety" score={airline.safetyScore ?? 0} delay={100} color="#22C55E" />
          <ScoreBar label="Value" score={airline.valueScore ?? 0} delay={200} color="#F59E0B" />
          <ScoreBar label="Reliability" score={airline.reliabilityScore ?? 0} delay={300} color="#A78BFA" />
        </View>
      </View>

      {/* Insight sections */}
      <View style={styles.insights}>
        <InsightSection
          icon="sun"
          title="Seat Comfort"
          content={airline.seatComfortSummary ?? ""}
        />
        <InsightSection
          icon="clock"
          title="Cancellation & Delays"
          content={airline.cancellationReputation ?? ""}
        />
        <InsightSection
          icon="briefcase"
          title="Baggage Policy"
          content={airline.baggagePolicy ?? ""}
        />
        <InsightSection
          icon="globe"
          title="Long-Haul Verdict"
          content={airline.longHaulVerdict ?? ""}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  loadingText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  backBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  backBtnText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 },
  header: { padding: 20, paddingBottom: 28, alignItems: "center", gap: 10 },
  backButton: { position: "absolute", top: 0, left: 16, width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  airlineLogo: { width: 72, height: 72, borderRadius: 20, alignItems: "center", justifyContent: "center", marginTop: 20 },
  airlineCodeLarge: { fontSize: 24, fontFamily: "Inter_700Bold" },
  airlineName: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#FFFFFF", marginTop: 4 },
  overallScore: { borderWidth: 2, borderRadius: 16, paddingHorizontal: 20, paddingVertical: 10, alignItems: "center", marginTop: 4 },
  overallScoreNumber: { fontSize: 28, fontFamily: "Inter_700Bold" },
  overallScoreLabel: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.45)" },
  scoreCard: { margin: 16, borderRadius: 20, padding: 20, borderWidth: 1 },
  aiLabelRow: { marginBottom: 12 },
  aiLabel: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, gap: 5, alignSelf: "flex-start" },
  aiLabelText: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  aiSummary: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20, marginBottom: 16 },
  scores: { gap: 4 },
  insights: { paddingHorizontal: 16, gap: 10 },
  insightCard: { borderRadius: 16, padding: 16, borderWidth: 1 },
  insightHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  insightIcon: { width: 30, height: 30, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  insightTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  insightContent: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
});
