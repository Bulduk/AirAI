import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useAppAuth } from "@/contexts/AuthContext";
import { useRouter } from "expo-router";

interface SettingRowProps {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
}

function SettingRow({ icon, label, value, onPress, destructive }: SettingRowProps) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.settingRow, { backgroundColor: colors.card, opacity: pressed ? 0.8 : 1 }]}
    >
      <View style={[styles.settingIcon, { backgroundColor: destructive ? colors.destructive + "20" : colors.secondary }]}>
        <Feather name={icon as any} size={16} color={destructive ? colors.destructive : colors.primary} />
      </View>
      <Text style={[styles.settingLabel, { color: destructive ? colors.destructive : colors.foreground }]}>{label}</Text>
      {value ? (
        <Text style={[styles.settingValue, { color: colors.mutedForeground }]}>{value}</Text>
      ) : (
        !destructive && <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      )}
    </Pressable>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isSignedIn, userName, userEmail, userAvatarUrl, signOut } = useAppAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    await signOut();
    router.replace("/(auth)/sign-in");
  };

  const initials = userName ? userName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) : "?";

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16) }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Profile</Text>
      </View>

      {isSignedIn ? (
        <>
          {/* Avatar */}
          <View style={[styles.avatarSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.avatar, { backgroundColor: colors.primary + "30" }]}>
              <Text style={[styles.avatarText, { color: colors.primary }]}>{initials}</Text>
            </View>
            <View>
              <Text style={[styles.userName, { color: colors.foreground }]}>{userName ?? "Traveler"}</Text>
              <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{userEmail ?? ""}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>PREFERENCES</Text>
            <SettingRow icon="map-pin" label="Home Airport" value="Not set" />
            <SettingRow icon="bell" label="Push Notifications" value="On" />
            <SettingRow icon="moon" label="Appearance" value="Dark" />
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>ACCOUNT</Text>
            <SettingRow icon="info" label="App Version" value="1.0.0" />
            <SettingRow icon="log-out" label="Sign Out" onPress={handleSignOut} destructive />
          </View>
        </>
      ) : (
        <View style={styles.signInContainer}>
          <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
            <Feather name="user" size={32} color={colors.mutedForeground} />
          </View>
          <Text style={[styles.signInPrompt, { color: colors.foreground }]}>Sign in to sync your alerts and preferences</Text>
          <Pressable
            onPress={() => router.push("/(auth)/sign-in")}
            style={[styles.signInBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.signInBtnText}>Sign In</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  avatarSection: { flexDirection: "row", alignItems: "center", gap: 16, marginHorizontal: 16, marginBottom: 24, padding: 20, borderRadius: 16, borderWidth: 1 },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 22, fontFamily: "Inter_700Bold" },
  userName: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  userEmail: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  section: { marginBottom: 24, marginHorizontal: 16, gap: 2 },
  sectionTitle: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, marginBottom: 8, marginLeft: 4 },
  settingRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderRadius: 12, marginBottom: 2 },
  settingIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  settingLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  settingValue: { fontSize: 14, fontFamily: "Inter_400Regular" },
  signInContainer: { alignItems: "center", paddingTop: 60, gap: 16, paddingHorizontal: 40 },
  signInPrompt: { fontSize: 16, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  signInBtn: { paddingHorizontal: 40, paddingVertical: 16, borderRadius: 16, marginTop: 8 },
  signInBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
