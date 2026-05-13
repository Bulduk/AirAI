import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  FlatList,
  Platform,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { FlightCard } from "@/components/FlightCard";
import { useSearchFlights } from "@workspace/api-client-react";

const POPULAR_ROUTES = [
  { from: "LHR", to: "BCN", label: "London → Barcelona" },
  { from: "CDG", to: "ATH", label: "Paris → Athens" },
  { from: "AMS", to: "FCO", label: "Amsterdam → Rome" },
  { from: "FRA", to: "DXB", label: "Frankfurt → Dubai" },
];

const CABIN_OPTIONS = [
  { key: "economy", label: "Economy" },
  { key: "premium_economy", label: "Premium" },
  { key: "business", label: "Business" },
  { key: "first", label: "First" },
];

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [departureDate, setDepartureDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split("T")[0];
  });
  const [tripType, setTripType] = useState<"one_way" | "round_trip">("one_way");
  const [cabin, setCabin] = useState("economy");
  const [adults, setAdults] = useState(1);
  const [hasSearched, setHasSearched] = useState(false);

  const searchMutation = useSearchFlights();

  const handleSearch = async () => {
    if (!origin || !destination) return;
    Keyboard.dismiss();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setHasSearched(true);
    searchMutation.mutate({
      data: {
        origin: origin.toUpperCase(),
        destination: destination.toUpperCase(),
        departureDate,
        adults,
        cabinClass: cabin,
        tripType,
        flexibleDates: false,
      },
    });
  };

  const handleSwapAirports = () => {
    Haptics.selectionAsync();
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const flights = (searchMutation.data as any)?.flights ?? [];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <LinearGradient
        colors={["#0F1E3D", "#070B14"]}
        style={[styles.headerGradient, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16) }]}
      >
        <Text style={styles.greeting}>Find your next flight</Text>
        <Text style={styles.subtitle}>AI-powered analysis on every route</Text>
      </LinearGradient>

      {/* Search Card */}
      <View style={[styles.searchCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {/* Trip type toggle */}
        <View style={[styles.tripToggle, { backgroundColor: colors.secondary }]}>
          {(["one_way", "round_trip"] as const).map((type) => (
            <Pressable
              key={type}
              onPress={() => setTripType(type)}
              style={[
                styles.tripToggleBtn,
                tripType === type && { backgroundColor: colors.primary },
              ]}
            >
              <Text style={[
                styles.tripToggleText,
                { color: tripType === type ? "#fff" : colors.mutedForeground }
              ]}>
                {type === "one_way" ? "One Way" : "Round Trip"}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Origin / Destination */}
        <View style={[styles.airportRow, { borderColor: colors.border }]}>
          <View style={styles.airportInput}>
            <Text style={[styles.airportLabel, { color: colors.mutedForeground }]}>From</Text>
            <TextInput
              style={[styles.airportCode, { color: colors.foreground }]}
              placeholder="LHR"
              placeholderTextColor={colors.mutedForeground}
              value={origin}
              onChangeText={t => setOrigin(t.toUpperCase())}
              maxLength={3}
              autoCapitalize="characters"
            />
          </View>

          <Pressable onPress={handleSwapAirports} style={[styles.swapBtn, { backgroundColor: colors.secondary }]}>
            <Feather name="repeat" size={16} color={colors.primary} />
          </Pressable>

          <View style={[styles.airportInput, { alignItems: "flex-end" }]}>
            <Text style={[styles.airportLabel, { color: colors.mutedForeground }]}>To</Text>
            <TextInput
              style={[styles.airportCode, { color: colors.foreground, textAlign: "right" }]}
              placeholder="BCN"
              placeholderTextColor={colors.mutedForeground}
              value={destination}
              onChangeText={t => setDestination(t.toUpperCase())}
              maxLength={3}
              autoCapitalize="characters"
            />
          </View>
        </View>

        {/* Date and Adults row */}
        <View style={styles.detailsRow}>
          <View style={[styles.detailField, { backgroundColor: colors.secondary, flex: 1 }]}>
            <Feather name="calendar" size={14} color={colors.mutedForeground} />
            <TextInput
              style={[styles.detailInput, { color: colors.foreground }]}
              value={departureDate}
              onChangeText={setDepartureDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <View style={[styles.detailField, { backgroundColor: colors.secondary }]}>
            <Pressable onPress={() => setAdults(Math.max(1, adults - 1))} hitSlop={8}>
              <Feather name="minus" size={14} color={colors.primary} />
            </Pressable>
            <Text style={[styles.adultsText, { color: colors.foreground }]}>{adults}</Text>
            <Pressable onPress={() => setAdults(Math.min(9, adults + 1))} hitSlop={8}>
              <Feather name="plus" size={14} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        {/* Cabin class */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cabinScroll}>
          {CABIN_OPTIONS.map((opt) => (
            <Pressable
              key={opt.key}
              onPress={() => setCabin(opt.key)}
              style={[
                styles.cabinChip,
                {
                  backgroundColor: cabin === opt.key ? colors.primary + "20" : colors.secondary,
                  borderColor: cabin === opt.key ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={[styles.cabinText, { color: cabin === opt.key ? colors.primary : colors.mutedForeground }]}>
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Search button */}
        <Pressable
          onPress={handleSearch}
          style={[styles.searchBtn, { backgroundColor: colors.primary }]}
          disabled={searchMutation.isPending}
        >
          {searchMutation.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Feather name="search" size={18} color="#fff" />
              <Text style={styles.searchBtnText}>Search Flights</Text>
            </>
          )}
        </Pressable>
      </View>

      {/* Search Results */}
      {hasSearched && (
        <View style={styles.resultsSection}>
          <View style={styles.resultsHeader}>
            <Text style={[styles.resultsTitle, { color: colors.foreground }]}>
              {searchMutation.isPending ? "Searching..." : `${flights.length} flights found`}
            </Text>
            {flights.length > 0 && (
              <Text style={[styles.cheapest, { color: colors.primary }]}>
                from €{(searchMutation.data as any)?.cheapestPrice}
              </Text>
            )}
          </View>

          {searchMutation.isPending ? (
            <View style={styles.loadingFlights}>
              <ActivityIndicator color={colors.primary} size="large" />
            </View>
          ) : (
            flights.map((flight: any, index: number) => (
              <FlightCard
                key={flight.id}
                flight={flight}
                rank={index + 1 === 1 ? 1 : undefined}
              />
            ))
          )}
        </View>
      )}

      {/* Popular routes (shown when no search yet) */}
      {!hasSearched && (
        <View style={styles.popularSection}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Popular Routes</Text>
          {POPULAR_ROUTES.map((route, i) => (
            <Pressable
              key={i}
              onPress={() => {
                setOrigin(route.from);
                setDestination(route.to);
              }}
              style={({ pressed }) => [
                styles.popularRoute,
                { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Feather name="map-pin" size={14} color={colors.primary} />
              <Text style={[styles.popularRouteText, { color: colors.foreground }]}>{route.label}</Text>
              <Feather name="arrow-right" size={14} color={colors.mutedForeground} />
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerGradient: { paddingHorizontal: 20, paddingBottom: 24 },
  greeting: { fontSize: 28, fontFamily: "Inter_700Bold", color: "#FFFFFF", marginBottom: 4 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.45)" },
  searchCard: { marginHorizontal: 16, marginTop: -8, borderRadius: 20, padding: 16, borderWidth: 1, gap: 12, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 8 },
  tripToggle: { flexDirection: "row", borderRadius: 10, padding: 3, gap: 3 },
  tripToggleBtn: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: 8 },
  tripToggleText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  airportRow: { flexDirection: "row", alignItems: "center", borderBottomWidth: 1, paddingBottom: 12, gap: 8 },
  airportInput: { flex: 1, gap: 3 },
  airportLabel: { fontSize: 11, fontFamily: "Inter_500Medium", letterSpacing: 0.5 },
  airportCode: { fontSize: 28, fontFamily: "Inter_700Bold" },
  swapBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  detailsRow: { flexDirection: "row", gap: 10 },
  detailField: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, gap: 8 },
  detailInput: { fontSize: 14, fontFamily: "Inter_500Medium", flex: 1 },
  adultsText: { fontSize: 16, fontFamily: "Inter_700Bold", minWidth: 20, textAlign: "center" },
  cabinScroll: { marginHorizontal: -4 },
  cabinChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, marginHorizontal: 3 },
  cabinText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  searchBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", height: 52, borderRadius: 14, gap: 8 },
  searchBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  resultsSection: { marginTop: 24 },
  resultsHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", paddingHorizontal: 20, marginBottom: 12 },
  resultsTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  cheapest: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  loadingFlights: { height: 200, alignItems: "center", justifyContent: "center" },
  popularSection: { marginTop: 28, paddingHorizontal: 16 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  popularRoute: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  popularRouteText: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
});
