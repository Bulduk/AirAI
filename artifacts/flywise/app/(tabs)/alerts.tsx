import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  Modal,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useQueryClient } from "@tanstack/react-query";
import { useColors } from "@/hooks/useColors";
import { AlertCard } from "@/components/AlertCard";
import {
  useGetAlerts,
  useCreateAlert,
  useDeleteAlert,
  getGetAlertsQueryKey,
} from "@workspace/api-client-react";
import { useAppAuth } from "@/contexts/AuthContext";

export default function AlertsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isSignedIn } = useAppAuth();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [targetPrice, setTargetPrice] = useState("");

  const { data: alerts = [], isLoading } = useGetAlerts({ query: { enabled: isSignedIn } });
  const createAlert = useCreateAlert();
  const deleteAlert = useDeleteAlert();

  const handleCreate = async () => {
    if (!origin || !destination || !targetPrice) return;
    try {
      await createAlert.mutateAsync({
        data: {
          origin: origin.toUpperCase(),
          destination: destination.toUpperCase(),
          targetPrice: parseFloat(targetPrice),
          currency: "EUR",
        },
      });
      queryClient.invalidateQueries({ queryKey: getGetAlertsQueryKey() });
      setShowModal(false);
      setOrigin(""); setDestination(""); setTargetPrice("");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteAlert.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getGetAlertsQueryKey() });
    } catch {}
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16) }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Alerts</Text>
        {isSignedIn && (
          <Pressable
            onPress={() => setShowModal(true)}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="plus" size={20} color="#fff" />
          </Pressable>
        )}
      </View>

      {!isSignedIn ? (
        <View style={styles.signInPrompt}>
          <Feather name="lock" size={40} color={colors.mutedForeground} />
          <Text style={[styles.signInText, { color: colors.mutedForeground }]}>Sign in to manage your alerts</Text>
        </View>
      ) : isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingVertical: 16, paddingBottom: insets.bottom + 90 }}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item }) => (
            <AlertCard
              alert={item as any}
              onDelete={() => handleDelete(item.id)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name="bell-off" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No alerts yet</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Set a price target and we'll notify you when it drops</Text>
            </View>
          }
        />
      )}

      {/* Create Alert Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <Pressable style={styles.modalOverlay} onPress={() => setShowModal(false)} />
          <View style={[styles.modalSheet, { backgroundColor: colors.card, paddingBottom: insets.bottom + 24 }]}>
            <View style={[styles.dragHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>New Price Alert</Text>

            <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.input }]}>
              <TextInput
                style={[styles.input, { color: colors.foreground, flex: 1 }]}
                placeholder="From (e.g. LHR)"
                placeholderTextColor={colors.mutedForeground}
                value={origin}
                onChangeText={t => setOrigin(t.toUpperCase())}
                maxLength={3}
                autoCapitalize="characters"
              />
              <Feather name="arrow-right" size={16} color={colors.mutedForeground} />
              <TextInput
                style={[styles.input, { color: colors.foreground, flex: 1, textAlign: "right" }]}
                placeholder="To (e.g. BCN)"
                placeholderTextColor={colors.mutedForeground}
                value={destination}
                onChangeText={t => setDestination(t.toUpperCase())}
                maxLength={3}
                autoCapitalize="characters"
              />
            </View>

            <View style={[styles.priceInput, { borderColor: colors.border, backgroundColor: colors.input }]}>
              <Text style={[styles.currencySymbol, { color: colors.mutedForeground }]}>€</Text>
              <TextInput
                style={[styles.input, { color: colors.foreground, flex: 1 }]}
                placeholder="Max price"
                placeholderTextColor={colors.mutedForeground}
                value={targetPrice}
                onChangeText={setTargetPrice}
                keyboardType="numeric"
              />
            </View>

            <Pressable
              onPress={handleCreate}
              style={[styles.createBtn, { backgroundColor: colors.primary, opacity: createAlert.isPending ? 0.7 : 1 }]}
              disabled={createAlert.isPending}
            >
              <Text style={styles.createBtnText}>
                {createAlert.isPending ? "Creating..." : "Create Alert"}
              </Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  loading: { flex: 1, alignItems: "center", justifyContent: "center" },
  signInPrompt: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  signInText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  empty: { alignItems: "center", justifyContent: "center", paddingTop: 80, paddingHorizontal: 40, gap: 10 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  modalOverlay: { flex: 1, justifyContent: "flex-end" },
  modalSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, gap: 16 },
  dragHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 8 },
  modalTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  inputRow: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 4, gap: 8 },
  priceInput: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 4 },
  currencySymbol: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  input: { fontSize: 16, fontFamily: "Inter_500Medium", paddingVertical: 12 },
  createBtn: { borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  createBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
