import { Text, View, TouchableOpacity, Platform, ActivityIndicator, TextInput, ScrollView, KeyboardAvoidingView, Alert } from "react-native";
import { useState, useEffect } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import * as WebBrowser from "expo-web-browser";
import * as SecureStore from "expo-secure-store";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import { getLoginUrl } from "@/constants/oauth";

// Credenciais Master para implantação
const MASTER_CREDENTIALS = [
  {
    email: "admin@manualdeluxe.com",
    password: "ManualDeluxe@2026!",
    role: "developer",
    name: "Administrador Manual Deluxe",
    builderCode: "PILOTO-001",
  },
  {
    email: "talles.afonso@terrazzas.com.br",
    password: "Terrazzas@2026!",
    role: "developer",
    name: "Talles Afonso - Terrazzas",
    builderCode: "TERRAZZAS-2026",
  },
];

// Função para validar credenciais master
function validateMasterCredentials(email: string, password: string) {
  const credential = MASTER_CREDENTIALS.find(
    (c) => c.email.toLowerCase() === email.toLowerCase() && c.password === password
  );
  return credential || null;
}

export default function LoginScreen() {
  const colors = useColors();
  const { user, isAuthenticated, loading: authLoading, refresh } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  // Estados para login com email/senha
  const [showEmailLogin, setShowEmailLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);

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

  const handleOAuthLogin = async () => {
    handleHaptic();
    setIsLoggingIn(true);

    try {
      const loginUrl = getLoginUrl();
      
      if (Platform.OS === "web") {
        window.location.href = loginUrl;
      } else {
        const result = await WebBrowser.openAuthSessionAsync(
          loginUrl,
          undefined
        );

        if (result.type === "success") {
          await refresh();
        }
      }
    } catch (error) {
      console.error("Erro no login:", error);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleEmailLogin = async () => {
    if (isBlocked) {
      Alert.alert(
        "Acesso Bloqueado",
        "Muitas tentativas de login. Aguarde 5 minutos ou entre em contato com o suporte."
      );
      return;
    }

    if (!email.trim() || !password.trim()) {
      setError("Preencha todos os campos");
      return;
    }

    handleHaptic();
    setIsLoggingIn(true);
    setError("");

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Verificar credenciais Master
      const credential = validateMasterCredentials(email, password);
      if (credential) {
        await SecureStore.setItemAsync(
          "user_session",
          JSON.stringify({
            email: credential.email,
            name: credential.name,
            role: credential.role,
            builderCode: credential.builderCode,
            loginAt: new Date().toISOString(),
          })
        );
        
        router.replace("/(builder)");
        return;
      }

      // Credenciais inválidas
      setLoginAttempts((prev) => prev + 1);
      
      if (loginAttempts >= 4) {
        setIsBlocked(true);
        setTimeout(() => {
          setIsBlocked(false);
          setLoginAttempts(0);
        }, 5 * 60 * 1000);
        setError("Muitas tentativas. Acesso bloqueado por 5 minutos.");
      } else {
        setError(`Email ou senha incorretos. Tentativa ${loginAttempts + 1}/5`);
      }
    } catch (err) {
      setError("Erro ao fazer login. Tente novamente.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleContinueAsGuest = () => {
    handleHaptic();
    router.replace("/select-profile" as any);
  };

  const handleRequestAccess = () => {
    handleHaptic();
    router.push("/request-access" as any);
  };

  const handlePurchasePlan = () => {
    handleHaptic();
    router.push("/plans" as any);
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
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 px-6">
            {/* Logo e Título */}
            <View className="items-center pt-8 pb-6">
              <View className="w-20 h-20 rounded-2xl bg-primary items-center justify-center mb-4 shadow-lg">
                <IconSymbol name="building.2.fill" size={40} color="#fff" />
              </View>
              <Text className="text-2xl font-bold text-foreground mb-1">Manual Deluxe</Text>
              <Text className="text-sm text-muted text-center">
                Gestão inteligente para edifícios de luxo
              </Text>
            </View>

            {/* Formulário de Login com Email/Senha */}
            {showEmailLogin ? (
              <View className="bg-surface rounded-2xl p-5 border border-border mb-6">
                <View className="flex-row items-center justify-between mb-4">
                  <Text className="text-lg font-bold text-foreground">
                    Entrar com Email
                  </Text>
                  <TouchableOpacity onPress={() => setShowEmailLogin(false)}>
                    <Text className="text-primary text-sm">Voltar</Text>
                  </TouchableOpacity>
                </View>

                {/* Campo Email */}
                <View className="mb-3">
                  <Text className="text-xs font-medium text-muted mb-1.5">Email</Text>
                  <View className="flex-row items-center bg-background rounded-xl border border-border px-3">
                    <IconSymbol name="paperplane.fill" size={18} color={colors.muted} />
                    <TextInput
                      className="flex-1 py-3 px-2 text-foreground text-sm"
                      placeholder="seu@email.com"
                      placeholderTextColor={colors.muted}
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!isLoggingIn && !isBlocked}
                    />
                  </View>
                </View>

                {/* Campo Senha */}
                <View className="mb-3">
                  <Text className="text-xs font-medium text-muted mb-1.5">Senha</Text>
                  <View className="flex-row items-center bg-background rounded-xl border border-border px-3">
                    <IconSymbol name="house.fill" size={18} color={colors.muted} />
                    <TextInput
                      className="flex-1 py-3 px-2 text-foreground text-sm"
                      placeholder="••••••••"
                      placeholderTextColor={colors.muted}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      editable={!isLoggingIn && !isBlocked}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} className="p-1">
                      <IconSymbol
                        name="house.fill"
                        size={18}
                        color={colors.muted}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Erro */}
                {error ? (
                  <View className="bg-error/10 rounded-lg p-2 mb-3">
                    <Text className="text-error text-xs text-center">{error}</Text>
                  </View>
                ) : null}

                {/* Esqueci a senha */}
                <TouchableOpacity className="mb-4" disabled={isLoggingIn}>
                  <Text className="text-primary text-xs text-right">Esqueci minha senha</Text>
                </TouchableOpacity>

                {/* Botão Entrar */}
                <TouchableOpacity
                  onPress={handleEmailLogin}
                  disabled={isLoggingIn || isBlocked}
                  className={`py-3.5 rounded-xl items-center ${
                    isLoggingIn || isBlocked ? "bg-primary/50" : "bg-primary"
                  }`}
                >
                  {isLoggingIn ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white font-bold text-base">Entrar</Text>
                  )}
                </TouchableOpacity>

                {/* Credenciais Master (desenvolvimento) */}
                {__DEV__ && (
                  <View className="mt-4 p-3 bg-warning/10 rounded-lg border border-warning/30">
                    <Text className="text-warning font-bold text-xs mb-2">
                      🔐 Credenciais Master (Dev)
                    </Text>
                    {MASTER_CREDENTIALS.map((cred, idx) => (
                      <View key={idx} className="mb-2">
                        <Text className="text-muted text-xs font-semibold">{cred.builderCode}:</Text>
                        <Text className="text-muted text-xs">Email: {cred.email}</Text>
                        <Text className="text-muted text-xs">Senha: {cred.password}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ) : (
              <>
                {/* Features compactas */}
                <View className="mb-6">
                  <View className="flex-row flex-wrap justify-center gap-2">
                    {[
                      { icon: "doc.text.fill", text: "Manuais" },
                      { icon: "wrench.and.screwdriver.fill", text: "Assistência" },
                      { icon: "shield.fill", text: "Dossiê" },
                      { icon: "bell.fill", text: "Alertas" },
                    ].map((feature, index) => (
                      <View key={index} className="flex-row items-center bg-surface rounded-full px-3 py-2 border border-border">
                        <IconSymbol name={feature.icon as any} size={14} color={colors.primary} />
                        <Text className="text-xs text-foreground ml-1.5">{feature.text}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Botões de Login */}
                <View className="gap-3 mb-6">
                  {/* Login com OAuth */}
                  <TouchableOpacity
                    className={`rounded-xl p-4 items-center ${
                      isLoggingIn ? "bg-primary/50" : "bg-primary"
                    }`}
                    activeOpacity={0.8}
                    onPress={handleOAuthLogin}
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

                  {/* Login com Email/Senha */}
                  <TouchableOpacity
                    className="rounded-xl p-4 items-center bg-surface border border-border"
                    activeOpacity={0.8}
                    onPress={() => setShowEmailLogin(true)}
                  >
                    <View className="flex-row items-center">
                      <IconSymbol name="paperplane.fill" size={20} color={colors.foreground} />
                      <Text className="text-base font-medium text-foreground ml-2">
                        Entrar com Email
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>

                {/* Separador */}
                <View className="flex-row items-center mb-6">
                  <View className="flex-1 h-px bg-border" />
                  <Text className="mx-4 text-muted text-xs">ou</Text>
                  <View className="flex-1 h-px bg-border" />
                </View>

                {/* Opções Alternativas */}
                <View className="gap-3 mb-6">
                  {/* Solicitar Acesso */}
                  <TouchableOpacity
                    onPress={handleRequestAccess}
                    className="bg-surface border-2 border-primary/30 rounded-xl py-3.5 px-4 flex-row items-center"
                  >
                    <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                      <IconSymbol name="house.fill" size={20} color={colors.primary} />
                    </View>
                    <View className="ml-3 flex-1">
                      <Text className="text-foreground font-bold text-sm">
                        Solicitar Acesso
                      </Text>
                      <Text className="text-muted text-xs">
                        Proprietário de construtora parceira
                      </Text>
                    </View>
                    <IconSymbol name="chevron.right" size={18} color={colors.muted} />
                  </TouchableOpacity>

                  {/* Adquirir Plano */}
                  <TouchableOpacity
                    onPress={handlePurchasePlan}
                    className="bg-primary/5 border border-primary/20 rounded-xl py-3.5 px-4 flex-row items-center"
                  >
                    <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                      <IconSymbol name="building.2.fill" size={20} color={colors.primary} />
                    </View>
                    <View className="ml-3 flex-1">
                      <Text className="text-foreground font-bold text-sm">
                        Adquirir Plano
                      </Text>
                      <Text className="text-muted text-xs">
                        Construtoras e incorporadoras
                      </Text>
                    </View>
                    <IconSymbol name="chevron.right" size={18} color={colors.muted} />
                  </TouchableOpacity>
                </View>

                {/* Continuar como convidado */}
                <TouchableOpacity
                  className="py-3 items-center"
                  activeOpacity={0.8}
                  onPress={handleContinueAsGuest}
                >
                  <Text className="text-muted text-sm">
                    Explorar demonstração →
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {/* Footer */}
            <View className="py-6">
              <Text className="text-xs text-muted text-center">
                Ao continuar, você concorda com nossos{"\n"}
                <Text className="text-primary">Termos de Uso</Text> e{" "}
                <Text className="text-primary">Política de Privacidade</Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
