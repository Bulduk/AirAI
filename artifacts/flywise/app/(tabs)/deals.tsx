import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { DealCard } from "@/components/DealCard";
import { useGetDeals } from "@workspace/api-client-react";

const FILTER_OPTIONS = [
  { key: null, label: "All Deals" },
  { key: "cheapest", label: "Cheapest" },
  { key: "trending", label: "Trending" },
  { key: "error_fare", label: "Error Fares" },
];

export default function DealsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const { data: dealsData, isLoading, refetch } = useGetDeals({
    type: activeFilter ?? undefined,
    limit: 20,
  });

  const deals = dealsData?.deals ?? [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16) }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Deals</Text>
        <Pressable onPress={() => refetch()}>
          <Feather name="refresh-cw" size={20} color={colors.mutedForeground} />
        </Pressable>
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={FILTER_OPTIONS}
          keyExtractor={(item) => String(item.key)}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setActiveFilter(item.key)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: activeFilter === item.key ? colors.primary : colors.secondary,
                  borderColor: activeFilter === item.key ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={[styles.filterText, { color: activeFilter === item.key ? "#fff" : colors.mutedForeground }]}>
                {item.label}
              </Text>
            </Pressable>
          )}
        />
      </View>

      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={deals}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingVertical: 16, paddingBottom: insets.bottom + 90 }}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item }) => (
            <DealCard
              deal={item}
              onSaveAlert={() => {}}
            />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name="tag" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No deals found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  filters: { marginBottom: 8 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  loading: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", justifyContent: "center", paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 16, fontFamily: "Inter_400Regular" },
});
