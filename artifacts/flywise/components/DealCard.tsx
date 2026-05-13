import React from "react";
import { View, Text, StyleSheet, Pressable, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface Deal {
  id: number;
  origin: string;
  destination: string;
  originCity: string | null;
  destinationCity: string | null;
  price: number;
  currency: string;
  airline: string;
  airlineCode: string;
  departureDate: string;
  dealType: string;
  discount: number;
  title: string;
  description: string;
}

interface DealCardProps {
  deal: Deal;
  onSaveAlert?: () => void;
  onShare?: () => void;
}

const DEAL_GRADIENTS: Record<string, string[]> = {
  cheapest: ["#0F2557", "#1A3A7A"],
  trending: ["#1A0A3D", "#3D1A7A"],
  error_fare: ["#3D0A0A", "#7A1A1A"],
};

const DEAL_LABELS: Record<string, string> = {
  cheapest: "CHEAPEST",
  trending: "TRENDING",
  error_fare: "ERROR FARE",
};

const DEAL_ICON_COLORS: Record<string, string> = {
  cheapest: "#4F8EF7",
  trending: "#A78BFA",
  error_fare: "#F87171",
};

export function DealCard({ deal, onSaveAlert, onShare }: DealCardProps) {
  const colors = useColors();
  const gradient = DEAL_GRADIENTS[deal.dealType] ?? DEAL_GRADIENTS.cheapest;
  const iconColor = DEAL_ICON_COLORS[deal.dealType] ?? colors.primary;
  const label = DEAL_LABELS[deal.dealType] ?? "DEAL";

  const handleSave = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSaveAlert?.();
  };

  return (
    <LinearGradient
      colors={gradient as [string, string]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View style={styles.header}>
        <View style={[styles.badge, { backgroundColor: iconColor + "25", borderColor: iconColor + "40" }]}>
          <Text style={[styles.badgeText, { color: iconColor }]}>{label}</Text>
        </View>
        <View style={[styles.discountBadge, { backgroundColor: "#22C55E20" }]}>
          <Text style={styles.discountText}>-{deal.discount}%</Text>
        </View>
      </View>

      <View style={styles.routeSection}>
        <View style={styles.routeItem}>
          <Text style={styles.cityCode}>{deal.origin}</Text>
          <Text style={styles.cityName}>{deal.originCity ?? deal.origin}</Text>
        </View>
        <View style={styles.arrowContainer}>
          <Feather name="arrow-right" size={20} color="rgba(255,255,255,0.4)" />
        </View>
        <View style={[styles.routeItem, { alignItems: "flex-end" }]}>
          <Text style={styles.cityCode}>{deal.destination}</Text>
          <Text style={styles.cityName}>{deal.destinationCity ?? deal.destination}</Text>
        </View>
      </View>

      <View style={styles.priceRow}>
        <View>
          <Text style={styles.fromText}>from</Text>
          <Text style={styles.price}>
            {deal.currency === "EUR" ? "€" : "$"}{deal.price}
          </Text>
        </View>
        <Text style={styles.airline}>{deal.airline}</Text>
      </View>

      <View style={styles.footer}>
        <View>
          <Text style={styles.title}>{deal.title}</Text>
          <Text style={styles.date}>{new Date(deal.departureDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</Text>
        </View>
        <View style={styles.actions}>
          <Pressable onPress={handleSave} style={[styles.actionBtn, { backgroundColor: "rgba(255,255,255,0.12)" }]}>
            <Feather name="bell" size={16} color="rgba(255,255,255,0.85)" />
          </Pressable>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    width: SCREEN_WIDTH - 32,
    marginHorizontal: 16,
    borderRadius: 24,
    padding: 24,
    minHeight: 220,
    justifyContent: "space-between",
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  badgeText: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  discountBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  discountText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#22C55E" },
  routeSection: { flexDirection: "row", alignItems: "center", marginVertical: 20 },
  routeItem: { flex: 1 },
  cityCode: { fontSize: 32, fontFamily: "Inter_700Bold", color: "#FFFFFF", letterSpacing: -0.5 },
  cityName: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.5)", marginTop: 2 },
  arrowContainer: { paddingHorizontal: 12 },
  priceRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  fromText: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.45)" },
  price: { fontSize: 28, fontFamily: "Inter_700Bold", color: "#FFFFFF" },
  airline: { fontSize: 12, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.5)" },
  footer: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 16 },
  title: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.85)", marginBottom: 4 },
  date: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.45)" },
  actions: { flexDirection: "row", gap: 8 },
  actionBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
});
