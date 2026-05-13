import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useOAuth } from "@clerk/expo";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

export default function SignInScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const { startOAuthFlow } = useOAuth({ strategy: "oauth_google" });

  const handleGoogleSignIn = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setLoading(true);
      const { createdSessionId, setActive } = await startOAuthFlow();
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        router.replace("/(tabs)");
      }
    } catch (err) {
      console.error("OAuth error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={["#0A1628", "#07090F"]}
        style={StyleSheet.absoluteFill}
      />

      {/* Background decoration */}
      <View style={[styles.orb1, { backgroundColor: colors.primary + "25" }]} />
      <View style={[styles.orb2, { backgroundColor: colors.accent + "20" }]} />

      <View style={[styles.content, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 40 }]}>
        {/* Logo area */}
        <View style={styles.logoArea}>
          <LinearGradient
            colors={[colors.primary, colors.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoContainer}
          >
            <Feather name="send" size={32} color="#FFFFFF" />
          </LinearGradient>
          <Text style={styles.appName}>FlyWise AI</Text>
          <Text style={[styles.tagline, { color: "rgba(255,255,255,0.45)" }]}>
            AI-powered flight intelligence
          </Text>
        </View>

        {/* Features */}
        <View style={styles.features}>
          {[
            { icon: "search", text: "Search & compare flights instantly" },
            { icon: "cpu", text: "AI comfort, safety & value scores" },
            { icon: "bell", text: "Get alerts when prices drop" },
            { icon: "trending-down", text: "Exclusive deals and error fares" },
          ].map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primary + "20" }]}>
                <Feather name={f.icon as any} size={16} color={colors.primary} />
              </View>
              <Text style={[styles.featureText, { color: "rgba(255,255,255,0.7)" }]}>{f.text}</Text>
            </View>
          ))}
        </View>

        {/* Sign in button */}
        <View style={styles.actions}>
          <Pressable
            onPress={handleGoogleSignIn}
            disabled={loading}
            style={({ pressed }) => [
              styles.googleBtn,
              { backgroundColor: "#FFFFFF", opacity: pressed ? 0.9 : 1 },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#333" />
            ) : (
              <>
                <Text style={styles.googleG}>G</Text>
                <Text style={styles.googleBtnText}>Continue with Google</Text>
              </>
            )}
          </Pressable>

          <Text style={[styles.disclaimer, { color: "rgba(255,255,255,0.3)" }]}>
            By continuing, you agree to our Terms & Privacy Policy
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  orb1: { position: "absolute", width: 300, height: 300, borderRadius: 150, top: -80, left: -80 },
  orb2: { position: "absolute", width: 250, height: 250, borderRadius: 125, bottom: 100, right: -60 },
  content: { flex: 1, paddingHorizontal: 28, justifyContent: "space-between" },
  logoArea: { alignItems: "center", gap: 12 },
  logoContainer: { width: 80, height: 80, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  appName: { fontSize: 36, fontFamily: "Inter_700Bold", color: "#FFFFFF", letterSpacing: -1 },
  tagline: { fontSize: 16, fontFamily: "Inter_400Regular", textAlign: "center" },
  features: { gap: 14 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  featureIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  featureText: { fontSize: 15, fontFamily: "Inter_400Regular", flex: 1 },
  actions: { gap: 14 },
  googleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    borderRadius: 16,
    gap: 12,
  },
  googleG: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#4285F4" },
  googleBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#1A1A1A" },
  disclaimer: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
});
