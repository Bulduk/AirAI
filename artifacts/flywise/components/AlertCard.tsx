import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

interface Alert {
  id: number;
  origin: string;
  destination: string;
  targetPrice: number;
  currency: string;
  currentPrice: number | null;
  departureDate: string | null;
  isActive: boolean;
  lastTriggeredAt: string | null;
  createdAt: string;
}

interface AlertCardProps {
  alert: Alert;
  onDelete?: () => void;
}

export function AlertCard({ alert, onDelete }: AlertCardProps) {
  const colors = useColors();
  const isTriggered = alert.currentPrice !== null && alert.currentPrice <= alert.targetPrice;
  const symbol = alert.currency === "EUR" ? "€" : "$";

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onDelete?.();
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: isTriggered ? "#22C55E40" : colors.border }]}>
      {isTriggered && (
        <View style={styles.triggeredBanner}>
          <Text style={styles.triggeredText}>Price dropped below target!</Text>
        </View>
      )}

      <View style={styles.header}>
        <View style={styles.route}>
          <Text style={[styles.airport, { color: colors.foreground }]}>{alert.origin}</Text>
          <Feather name="arrow-right" size={14} color={colors.mutedForeground} style={{ marginHorizontal: 8 }} />
          <Text style={[styles.airport, { color: colors.foreground }]}>{alert.destination}</Text>
        </View>
        <Pressable onPress={handleDelete} hitSlop={10}>
          <Feather name="trash-2" size={16} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <View style={styles.priceRow}>
        <View>
          <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>Alert when below</Text>
          <Text style={[styles.targetPrice, { color: colors.foreground }]}>{symbol}{alert.targetPrice}</Text>
        </View>
        {alert.currentPrice !== null && (
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>Current</Text>
            <Text style={[styles.currentPrice, { color: isTriggered ? "#22C55E" : colors.destructive }]}>
              {symbol}{alert.currentPrice}
            </Text>
          </View>
        )}
      </View>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <View style={[styles.statusDot, { backgroundColor: alert.isActive ? "#22C55E" : colors.mutedForeground }]} />
        <Text style={[styles.status, { color: colors.mutedForeground }]}>
          {alert.isActive ? "Active" : "Paused"}
          {alert.departureDate ? ` · ${new Date(alert.departureDate).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ""}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 10, borderWidth: 1, overflow: "hidden" },
  triggeredBanner: { backgroundColor: "#22C55E20", padding: 6, borderRadius: 8, marginBottom: 12 },
  triggeredText: { color: "#22C55E", fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  route: { flexDirection: "row", alignItems: "center" },
  airport: { fontSize: 18, fontFamily: "Inter_700Bold" },
  priceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 },
  priceLabel: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 2 },
  targetPrice: { fontSize: 24, fontFamily: "Inter_700Bold" },
  currentPrice: { fontSize: 20, fontFamily: "Inter_700Bold" },
  footer: { flexDirection: "row", alignItems: "center", paddingTop: 10, borderTopWidth: 1 },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  status: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
