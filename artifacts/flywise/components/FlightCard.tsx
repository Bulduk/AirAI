import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface Flight {
  id: string;
  airline: string;
  airlineCode: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: number;
  price: number;
  currency: string;
  stops: number;
  cabinClass: string;
  baggageIncluded: boolean;
}

interface FlightCardProps {
  flight: Flight;
  isSelected?: boolean;
  onPress?: () => void;
  onCompare?: () => void;
  rank?: number;
}

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  } catch {
    return "--:--";
  }
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

const AIRLINE_COLORS: Record<string, string> = {
  LH: "#0052B4", BA: "#075AAA", FR: "#073590", AF: "#002395",
  KL: "#00A1DE", U2: "#FF6600", TK: "#C70A0C", IB: "#BD0000",
  EK: "#CC0000", QR: "#5C0632", SK: "#005287", VY: "#E45A00",
};

export function FlightCard({ flight, isSelected, onPress, onCompare, rank }: FlightCardProps) {
  const colors = useColors();
  const airlineColor = AIRLINE_COLORS[flight.airlineCode] ?? colors.primary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: isSelected ? colors.primary : colors.border,
          borderWidth: isSelected ? 2 : 1,
          opacity: pressed ? 0.95 : 1,
        },
      ]}
    >
      {rank === 1 && (
        <View style={[styles.bestBadge, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
          <Text style={[styles.bestBadgeText, { color: colors.primary }]}>Best Value</Text>
        </View>
      )}

      <View style={styles.header}>
        <View style={[styles.airlineBadge, { backgroundColor: airlineColor + "20" }]}>
          <Text style={[styles.airlineCode, { color: airlineColor }]}>{flight.airlineCode}</Text>
        </View>
        <Text style={[styles.airline, { color: colors.mutedForeground }]}>{flight.airline}</Text>
        <View style={styles.priceContainer}>
          <Text style={[styles.price, { color: colors.foreground }]}>
            {flight.currency === "EUR" ? "€" : "$"}{flight.price}
          </Text>
          {!flight.baggageIncluded && (
            <Text style={[styles.noBaggage, { color: colors.destructive }]}>+bag</Text>
          )}
        </View>
      </View>

      <View style={styles.routeRow}>
        <View style={styles.timeBlock}>
          <Text style={[styles.time, { color: colors.foreground }]}>{formatTime(flight.departureTime)}</Text>
          <Text style={[styles.airport, { color: colors.mutedForeground }]}>{flight.origin}</Text>
        </View>

        <View style={styles.routeCenter}>
          <Text style={[styles.duration, { color: colors.mutedForeground }]}>{formatDuration(flight.duration)}</Text>
          <View style={styles.routeLine}>
            <View style={[styles.dot, { backgroundColor: colors.primary }]} />
            <View style={[styles.line, { backgroundColor: colors.border }]} />
            {flight.stops > 0 && (
              <View style={[styles.stopDot, { backgroundColor: colors.accent }]} />
            )}
            <View style={[styles.line, { backgroundColor: colors.border }]} />
            <View style={[styles.dot, { backgroundColor: colors.accent }]} />
          </View>
          <Text style={[styles.stops, { color: flight.stops === 0 ? "#22C55E" : colors.mutedForeground }]}>
            {flight.stops === 0 ? "Direct" : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}`}
          </Text>
        </View>

        <View style={[styles.timeBlock, { alignItems: "flex-end" }]}>
          <Text style={[styles.time, { color: colors.foreground }]}>{formatTime(flight.arrivalTime)}</Text>
          <Text style={[styles.airport, { color: colors.mutedForeground }]}>{flight.destination}</Text>
        </View>
      </View>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <View style={styles.tags}>
          <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.tagText, { color: colors.mutedForeground }]}>{flight.cabinClass}</Text>
          </View>
          <View style={[styles.tag, { backgroundColor: flight.baggageIncluded ? "#22C55E20" : colors.secondary }]}>
            <Feather name="briefcase" size={10} color={flight.baggageIncluded ? "#22C55E" : colors.mutedForeground} />
            <Text style={[styles.tagText, { color: flight.baggageIncluded ? "#22C55E" : colors.mutedForeground, marginLeft: 3 }]}>
              {flight.baggageIncluded ? "Bag incl." : "No bag"}
            </Text>
          </View>
        </View>
        {onCompare && (
          <Pressable onPress={onCompare} hitSlop={8}>
            <Text style={[styles.compareBtn, { color: colors.primary }]}>Compare</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 10, overflow: "hidden" },
  bestBadge: { position: "absolute", top: 12, right: 12, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, borderWidth: 1 },
  bestBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  airlineBadge: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 8 },
  airlineCode: { fontSize: 12, fontFamily: "Inter_700Bold" },
  airline: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  priceContainer: { alignItems: "flex-end" },
  price: { fontSize: 22, fontFamily: "Inter_700Bold" },
  noBaggage: { fontSize: 10, fontFamily: "Inter_400Regular" },
  routeRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  timeBlock: { alignItems: "flex-start", minWidth: 50 },
  time: { fontSize: 20, fontFamily: "Inter_700Bold" },
  airport: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  routeCenter: { flex: 1, alignItems: "center", paddingHorizontal: 12 },
  duration: { fontSize: 11, fontFamily: "Inter_400Regular", marginBottom: 6 },
  routeLine: { flexDirection: "row", alignItems: "center", width: "100%", marginBottom: 4 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  stopDot: { width: 5, height: 5, borderRadius: 2.5 },
  line: { flex: 1, height: 1 },
  stops: { fontSize: 11, fontFamily: "Inter_500Medium" },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 10, borderTopWidth: 1 },
  tags: { flexDirection: "row", gap: 6 },
  tag: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  tagText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  compareBtn: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
});
