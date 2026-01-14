import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { HelpIcon } from "@/components/HelpIcon";

// Códigos de construtoras parceiras válidos (simulação)
const VALID_BUILDER_CODES = [
  { code: "PILOTO-001", name: "Construtora Piloto", developments: ["Edifício Aurora", "Residencial Sol Nascente"] },
  { code: "DEMO-2026", name: "Construtora Demo", developments: ["Torre Premium", "Condomínio Luxo"] },
];

export default function RequestAccessScreen() {
  const router = useRouter();
  const colors = useColors();

  const [step, setStep] = useState(1); // 1: Código, 2: Dados, 3: Confirmação
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Dados do formulário
  const [builderCode, setBuilderCode] = useState("");
  const [selectedBuilder, setSelectedBuilder] = useState<typeof VALID_BUILDER_CODES[0] | null>(null);
  const [selectedDevelopment, setSelectedDevelopment] = useState("");
  const [unitNumber, setUnitNumber] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
    if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`;
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const validateBuilderCode = () => {
    setError("");
    const builder = VALID_BUILDER_CODES.find(
      (b) => b.code.toUpperCase() === builderCode.toUpperCase()
    );

    if (!builder) {
      setError("Código de construtora não encontrado. Verifique com sua construtora.");
      return;
    }

    setSelectedBuilder(builder);
    setStep(2);
  };

  const validatePersonalData = () => {
    setError("");

    if (!fullName.trim()) {
      setError("Informe seu nome completo");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setError("Informe um email válido");
      return;
    }

    if (cpf.replace(/\D/g, "").length !== 11) {
      setError("Informe um CPF válido");
      return;
    }

    if (phone.replace(/\D/g, "").length < 10) {
      setError("Informe um telefone válido");
      return;
    }

    if (!selectedDevelopment) {
      setError("Selecione o empreendimento");
      return;
    }

    if (!unitNumber.trim()) {
      setError("Informe o número da unidade");
      return;
    }

    submitRequest();
  };

  const submitRequest = async () => {
    setIsLoading(true);
    setError("");

    try {
      // Simular envio para o servidor
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // TODO: Implementar chamada real ao backend
      // await trpc.accessRequests.create.mutate({
      //   builderCode: selectedBuilder?.code,
      //   development: selectedDevelopment,
      //   unitNumber,
      //   fullName,
      //   email,
      //   cpf: cpf.replace(/\D/g, ""),
      //   phone: phone.replace(/\D/g, ""),
      // });

      setStep(3);
    } catch (err) {
      setError("Erro ao enviar solicitação. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep1 = () => (
    <View className="flex-1">
      <View className="items-center mb-8">
        <View className="w-16 h-16 rounded-full bg-primary/10 items-center justify-center mb-4">
          <IconSymbol name="building.2.fill" size={32} color={colors.primary} />
        </View>
        <Text className="text-xl font-bold text-foreground text-center mb-2">
          Código da Construtora
        </Text>
        <Text className="text-sm text-muted text-center">
          Informe o código fornecido pela sua construtora para solicitar acesso ao Manual Deluxe
        </Text>
      </View>

      <View className="mb-6">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm font-medium text-foreground">Código de Acesso</Text>
          <HelpIcon
            title="Código de Acesso"
            description="Este código é fornecido pela construtora do seu imóvel. Geralmente está no contrato de compra ou foi enviado por email."
            examples={["PILOTO-001", "CONST-2026", "DEMO-001"]}
          />
        </View>
        <TextInput
          className="bg-surface border border-border rounded-xl px-4 py-4 text-foreground text-base"
          placeholder="Ex: PILOTO-001"
          placeholderTextColor={colors.muted}
          value={builderCode}
          onChangeText={(text) => setBuilderCode(text.toUpperCase())}
          autoCapitalize="characters"
          autoCorrect={false}
        />
      </View>

      {error ? (
        <View className="bg-error/10 rounded-lg p-3 mb-4">
          <Text className="text-error text-sm text-center">{error}</Text>
        </View>
      ) : null}

      <TouchableOpacity
        onPress={validateBuilderCode}
        disabled={!builderCode.trim()}
        className={`py-4 rounded-xl items-center ${
          builderCode.trim() ? "bg-primary" : "bg-primary/30"
        }`}
      >
        <Text className="text-white font-bold text-base">Verificar Código</Text>
      </TouchableOpacity>

      <View className="mt-8 p-4 bg-surface rounded-xl border border-border">
        <Text className="text-sm font-medium text-foreground mb-2">
          Não tem o código?
        </Text>
        <Text className="text-xs text-muted mb-3">
          Entre em contato com a construtora do seu imóvel ou verifique seu email de boas-vindas.
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/plans" as any)}
          className="flex-row items-center"
        >
          <Text className="text-primary text-sm">
            Sua construtora ainda não é parceira? Saiba mais →
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View className="flex-1">
      {/* Header com info da construtora */}
      <View className="bg-success/10 rounded-xl p-4 mb-6 border border-success/30">
        <View className="flex-row items-center">
          <IconSymbol name="building.2.fill" size={24} color={colors.success} />
          <View className="ml-3 flex-1">
            <Text className="text-success font-bold text-sm">Construtora Verificada</Text>
            <Text className="text-foreground text-base">{selectedBuilder?.name}</Text>
          </View>
          <TouchableOpacity onPress={() => setStep(1)}>
            <Text className="text-primary text-sm">Alterar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Empreendimento */}
        <View className="mb-4">
          <View className="flex-row items-center mb-2">
            <Text className="text-sm font-medium text-foreground">Empreendimento</Text>
            <HelpIcon
              title="Empreendimento"
              description="Selecione o nome do edifício ou condomínio onde está localizado seu imóvel."
              examples={selectedBuilder?.developments || []}
            />
          </View>
          <View className="gap-2">
            {selectedBuilder?.developments.map((dev) => (
              <TouchableOpacity
                key={dev}
                onPress={() => setSelectedDevelopment(dev)}
                className={`p-4 rounded-xl border ${
                  selectedDevelopment === dev
                    ? "bg-primary/10 border-primary"
                    : "bg-surface border-border"
                }`}
              >
                <Text
                  className={`text-base ${
                    selectedDevelopment === dev ? "text-primary font-bold" : "text-foreground"
                  }`}
                >
                  {dev}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Unidade */}
        <View className="mb-4">
          <View className="flex-row items-center mb-2">
            <Text className="text-sm font-medium text-foreground">Número da Unidade</Text>
            <HelpIcon
              title="Número da Unidade"
              description="Informe o número ou identificação do seu apartamento/casa."
              examples={["101", "1502", "Casa 15", "Bloco A - 304"]}
            />
          </View>
          <TextInput
            className="bg-surface border border-border rounded-xl px-4 py-4 text-foreground text-base"
            placeholder="Ex: 1502 ou Bloco A - 304"
            placeholderTextColor={colors.muted}
            value={unitNumber}
            onChangeText={setUnitNumber}
          />
        </View>

        {/* Nome Completo */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-foreground mb-2">Nome Completo</Text>
          <TextInput
            className="bg-surface border border-border rounded-xl px-4 py-4 text-foreground text-base"
            placeholder="Seu nome completo"
            placeholderTextColor={colors.muted}
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
          />
        </View>

        {/* Email */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-foreground mb-2">Email</Text>
          <TextInput
            className="bg-surface border border-border rounded-xl px-4 py-4 text-foreground text-base"
            placeholder="seu@email.com"
            placeholderTextColor={colors.muted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* CPF */}
        <View className="mb-4">
          <View className="flex-row items-center mb-2">
            <Text className="text-sm font-medium text-foreground">CPF</Text>
            <HelpIcon
              title="CPF"
              description="Seu CPF será usado para validar a titularidade do imóvel junto à construtora."
              examples={["123.456.789-00"]}
            />
          </View>
          <TextInput
            className="bg-surface border border-border rounded-xl px-4 py-4 text-foreground text-base"
            placeholder="000.000.000-00"
            placeholderTextColor={colors.muted}
            value={cpf}
            onChangeText={(text) => setCpf(formatCPF(text))}
            keyboardType="numeric"
            maxLength={14}
          />
        </View>

        {/* Telefone */}
        <View className="mb-6">
          <Text className="text-sm font-medium text-foreground mb-2">Telefone/WhatsApp</Text>
          <TextInput
            className="bg-surface border border-border rounded-xl px-4 py-4 text-foreground text-base"
            placeholder="(00) 00000-0000"
            placeholderTextColor={colors.muted}
            value={phone}
            onChangeText={(text) => setPhone(formatPhone(text))}
            keyboardType="phone-pad"
            maxLength={15}
          />
        </View>

        {error ? (
          <View className="bg-error/10 rounded-lg p-3 mb-4">
            <Text className="text-error text-sm text-center">{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          onPress={validatePersonalData}
          disabled={isLoading}
          className={`py-4 rounded-xl items-center mb-8 ${
            isLoading ? "bg-primary/50" : "bg-primary"
          }`}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-white font-bold text-base">Enviar Solicitação</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );

  const renderStep3 = () => (
    <View className="flex-1 items-center justify-center px-4">
      <View className="w-20 h-20 rounded-full bg-success/10 items-center justify-center mb-6">
        <IconSymbol name="checkmark.circle.fill" size={48} color={colors.success} />
      </View>
      
      <Text className="text-2xl font-bold text-foreground text-center mb-3">
        Solicitação Enviada!
      </Text>
      
      <Text className="text-base text-muted text-center mb-8">
        Sua solicitação foi enviada para aprovação. Você receberá um email em{" "}
        <Text className="text-foreground font-medium">{email}</Text> assim que seu acesso for liberado.
      </Text>

      <View className="bg-surface rounded-xl p-5 w-full border border-border mb-8">
        <Text className="text-sm font-bold text-foreground mb-3">Resumo da Solicitação</Text>
        
        <View className="gap-2">
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">Construtora:</Text>
            <Text className="text-sm text-foreground">{selectedBuilder?.name}</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">Empreendimento:</Text>
            <Text className="text-sm text-foreground">{selectedDevelopment}</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">Unidade:</Text>
            <Text className="text-sm text-foreground">{unitNumber}</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">Solicitante:</Text>
            <Text className="text-sm text-foreground">{fullName}</Text>
          </View>
        </View>
      </View>

      <View className="bg-primary/10 rounded-xl p-4 w-full border border-primary/30 mb-8">
        <View className="flex-row items-start">
          <IconSymbol name="clock.fill" size={20} color={colors.primary} />
          <View className="ml-3 flex-1">
            <Text className="text-sm font-medium text-foreground mb-1">
              Prazo de Aprovação
            </Text>
            <Text className="text-xs text-muted">
              A construtora tem até 48 horas úteis para analisar e aprovar sua solicitação.
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        onPress={() => router.replace("/login" as any)}
        className="py-4 px-8 rounded-xl bg-primary"
      >
        <Text className="text-white font-bold text-base">Voltar ao Login</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScreenContainer className="bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1 px-6 pt-4">
          {/* Header */}
          <View className="flex-row items-center mb-6">
            <TouchableOpacity
              onPress={() => {
                if (step > 1 && step < 3) {
                  setStep(step - 1);
                } else {
                  router.back();
                }
              }}
              className="p-2 -ml-2"
            >
              <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
            </TouchableOpacity>
            <Text className="text-lg font-bold text-foreground ml-2">
              Solicitar Acesso
            </Text>
            {step < 3 && (
              <Text className="text-sm text-muted ml-auto">
                Passo {step} de 2
              </Text>
            )}
          </View>

          {/* Progress Bar */}
          {step < 3 && (
            <View className="flex-row gap-2 mb-6">
              <View className={`flex-1 h-1 rounded-full ${step >= 1 ? "bg-primary" : "bg-border"}`} />
              <View className={`flex-1 h-1 rounded-full ${step >= 2 ? "bg-primary" : "bg-border"}`} />
            </View>
          )}

          {/* Content */}
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
