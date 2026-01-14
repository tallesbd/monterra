import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
  useWindowDimensions,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";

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

/**
 * Rota /app - Acesso Web ao Sistema
 * Página de login dedicada para acesso via browser desktop
 */
export default function AppLoginScreen() {
  const router = useRouter();
  const colors = useColors();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === "web" && width >= 1024;
  const { user, isAuthenticated, loading: authLoading, refresh } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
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
      router.replace("/(builder)");
    }
  }, [isAuthenticated, user]);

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
      await new Promise((resolve) => setTimeout(resolve, 800));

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

        // Redirecionar para dashboard web ou módulo construtora
        if (isDesktop) {
          router.replace("/(builder)/dashboard-web");
        } else {
          router.replace("/(builder)");
        }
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

  const handleOAuthLogin = async () => {
    handleHaptic();
    setIsLoggingIn(true);

    try {
      const loginUrl = getLoginUrl();

      if (Platform.OS === "web") {
        window.location.href = loginUrl;
      } else {
        const result = await WebBrowser.openAuthSessionAsync(loginUrl, undefined);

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

  const handleForgotPassword = () => {
    handleHaptic();
    Alert.alert(
      "Recuperar Senha",
      "Entre em contato com o suporte para redefinir sua senha: suporte@manualdeluxe.com"
    );
  };

  const handleRequestAccess = () => {
    handleHaptic();
    router.push("/request-access");
  };

  const handleBackToHome = () => {
    handleHaptic();
    router.push("/");
  };

  if (authLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-muted mt-4">Verificando autenticação...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View className="flex-row items-center justify-between px-6 py-4 border-b border-border">
            <TouchableOpacity onPress={handleBackToHome} className="flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-xl bg-primary items-center justify-center">
                <IconSymbol name="building.2.fill" size={24} color="#fff" />
              </View>
              <Text className="text-xl font-bold text-foreground">Manual Deluxe</Text>
            </TouchableOpacity>
          </View>

          {/* Main Content */}
          <View
            className="flex-1 items-center justify-center px-6 py-12"
            style={{ paddingHorizontal: isDesktop ? 80 : 24 }}
          >
            <View
              className="w-full bg-surface rounded-3xl border border-border p-8 shadow-lg"
              style={{ maxWidth: 480 }}
            >
              {/* Logo e Título */}
              <View className="items-center mb-8">
                <View className="w-20 h-20 rounded-2xl bg-primary items-center justify-center mb-4 shadow-lg">
                  <IconSymbol name="building.2.fill" size={40} color="#fff" />
                </View>
                <Text className="text-2xl font-bold text-foreground mb-1">
                  Acessar Sistema
                </Text>
                <Text className="text-muted text-center">
                  Entre com suas credenciais para acessar o painel
                </Text>
              </View>

              {/* Formulário de Login */}
              <View className="gap-4">
                {/* Campo Email */}
                <View>
                  <Text className="text-sm font-medium text-muted mb-2">Email</Text>
                  <View className="flex-row items-center bg-background rounded-xl border border-border px-4">
                    <IconSymbol name="paperplane.fill" size={20} color={colors.muted} />
                    <TextInput
                      className="flex-1 py-4 px-3 text-foreground"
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
                <View>
                  <Text className="text-sm font-medium text-muted mb-2">Senha</Text>
                  <View className="flex-row items-center bg-background rounded-xl border border-border px-4">
                    <IconSymbol name="house.fill" size={20} color={colors.muted} />
                    <TextInput
                      className="flex-1 py-4 px-3 text-foreground"
                      placeholder="••••••••"
                      placeholderTextColor={colors.muted}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      editable={!isLoggingIn && !isBlocked}
                      onSubmitEditing={handleEmailLogin}
                      returnKeyType="done"
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      className="p-2"
                    >
                      <IconSymbol
                        name={showPassword ? "house.fill" : "house.fill"}
                        size={20}
                        color={colors.muted}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Erro */}
                {error ? (
                  <View className="bg-error/10 rounded-xl p-4 border border-error/30">
                    <Text className="text-error text-center">{error}</Text>
                  </View>
                ) : null}

                {/* Esqueci a senha */}
                <TouchableOpacity onPress={handleForgotPassword} disabled={isLoggingIn}>
                  <Text className="text-primary text-right font-medium">
                    Esqueci minha senha
                  </Text>
                </TouchableOpacity>

                {/* Botão Entrar */}
                <TouchableOpacity
                  onPress={handleEmailLogin}
                  disabled={isLoggingIn || isBlocked}
                  className={`py-4 rounded-xl items-center ${
                    isLoggingIn || isBlocked ? "bg-primary/50" : "bg-primary"
                  }`}
                >
                  {isLoggingIn ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white font-bold text-lg">Entrar</Text>
                  )}
                </TouchableOpacity>

                {/* Divisor */}
                <View className="flex-row items-center my-4">
                  <View className="flex-1 h-px bg-border" />
                  <Text className="text-muted mx-4">ou</Text>
                  <View className="flex-1 h-px bg-border" />
                </View>

                {/* Login com Google */}
                <TouchableOpacity
                  onPress={handleOAuthLogin}
                  disabled={isLoggingIn}
                  className="flex-row items-center justify-center py-4 rounded-xl border border-border bg-background"
                >
                  <Text className="text-lg mr-2">🔐</Text>
                  <Text className="text-foreground font-medium">
                    Continuar com Google
                  </Text>
                </TouchableOpacity>

                {/* Solicitar Acesso */}
                <View className="items-center mt-6">
                  <Text className="text-muted mb-2">Ainda não tem acesso?</Text>
                  <TouchableOpacity onPress={handleRequestAccess}>
                    <Text className="text-primary font-bold">Solicitar Acesso</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Info de Segurança */}
            <View className="flex-row items-center mt-8 gap-2">
              <IconSymbol name="shield.fill" size={16} color={colors.success} />
              <Text className="text-muted text-sm">
                Conexão segura com criptografia SSL
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View className="px-6 py-6 border-t border-border">
            <Text className="text-muted text-center text-sm">
              © 2026 Manual Deluxe. Todos os direitos reservados.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
