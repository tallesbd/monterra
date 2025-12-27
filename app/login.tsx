import { Text, View, TouchableOpacity, Platform, ActivityIndicator } from "react-native";
import { useState, useEffect } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import * as WebBrowser from "expo-web-browser";
import { Image } from "expo-image";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import { getLoginUrl } from "@/constants/oauth";

// Configuração do OAuth


export default function LoginScreen() {
  const colors = useColors();
  const { user, isAuthenticated, loading: authLoading, refresh } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  // Redirecionar se já estiver autenticado
  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace("/select-profile" as any);
    }
  }, [isAuthenticated, user]);

  const handleLogin = async () => {
    handleHaptic();
    setIsLoggingIn(true);

    try {
      const loginUrl = getLoginUrl();
      
      if (Platform.OS === "web") {
        // Web: redirecionar para OAuth
        window.location.href = loginUrl;
      } else {
        // Native: abrir browser para OAuth
        const result = await WebBrowser.openAuthSessionAsync(
          loginUrl,
          undefined
        );

        if (result.type === "success") {
          // O callback já processou o token
          await refresh();
        }
      }
    } catch (error) {
      console.error("Erro no login:", error);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleContinueAsGuest = () => {
    handleHaptic();
    router.replace("/select-profile" as any);
  };

  if (authLoading) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-muted mt-4">Verificando autenticação...</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <View className="flex-1 px-6">
        {/* Logo e Título */}
        <View className="flex-1 items-center justify-center">
          <View className="w-24 h-24 rounded-3xl bg-primary items-center justify-center mb-6 shadow-lg">
            <IconSymbol name="building.2.fill" size={48} color="#fff" />
          </View>
          <Text className="text-3xl font-bold text-foreground mb-2">Manual Deluxe</Text>
          <Text className="text-base text-muted text-center mb-8">
            Gestão inteligente para{"\n"}edifícios de luxo
          </Text>

          {/* Features */}
          <View className="w-full max-w-sm">
            {[
              { icon: "doc.text.fill", text: "Manuais interativos do imóvel" },
              { icon: "wrench.and.screwdriver.fill", text: "Assistência técnica integrada" },
              { icon: "shield.fill", text: "Dossiê jurídico com provas" },
              { icon: "bell.fill", text: "Alertas de manutenção" },
            ].map((feature, index) => (
              <View key={index} className="flex-row items-center mb-4">
                <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center mr-3">
                  <IconSymbol name={feature.icon as any} size={20} color={colors.primary} />
                </View>
                <Text className="text-sm text-foreground flex-1">{feature.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Botões */}
        <View className="pb-8">
          {/* Login com OAuth */}
          <TouchableOpacity
            className={`rounded-xl p-4 items-center mb-3 ${
              isLoggingIn ? "bg-primary/50" : "bg-primary"
            }`}
            activeOpacity={0.8}
            onPress={handleLogin}
            disabled={isLoggingIn}
          >
            {isLoggingIn ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View className="flex-row items-center">
                <IconSymbol name="person.fill" size={20} color="#fff" />
                <Text className="text-base font-semibold text-white ml-2">
                  Entrar com Manus
                </Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Continuar como convidado */}
          <TouchableOpacity
            className="rounded-xl p-4 items-center bg-surface border border-border"
            activeOpacity={0.8}
            onPress={handleContinueAsGuest}
          >
            <View className="flex-row items-center">
              <IconSymbol name="person.crop.circle.badge.questionmark" size={20} color={colors.foreground} />
              <Text className="text-base font-medium text-foreground ml-2">
                Continuar como Convidado
              </Text>
            </View>
          </TouchableOpacity>

          <Text className="text-xs text-muted text-center mt-4">
            Ao continuar, você concorda com nossos{"\n"}
            <Text className="text-primary">Termos de Uso</Text> e{" "}
            <Text className="text-primary">Política de Privacidade</Text>
          </Text>
        </View>
      </View>
    </ScreenContainer>
  );
}
