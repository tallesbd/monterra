import { useState, useRef } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet, Dimensions, Image } from "react-native";
import { useRouter } from "expo-router";
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming,
  interpolate,
} from "react-native-reanimated";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  icon: string;
  color: string;
  features: string[];
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 1,
    title: "Bem-vindo ao Manual Deluxe",
    description: "A plataforma completa para gestão de edifícios de luxo. Simplifique a comunicação entre proprietários, técnicos e construtoras.",
    icon: "building.2.fill",
    color: "#0a7ea4",
    features: [
      "Gestão centralizada de manuais",
      "Controle de garantias",
      "Histórico completo do imóvel",
    ],
  },
  {
    id: 2,
    title: "Chamados Simplificados",
    description: "Abra e acompanhe chamados de assistência técnica de forma rápida e organizada. Fotos, descrições e histórico em um só lugar.",
    icon: "doc.text.fill",
    color: "#22c55e",
    features: [
      "Abertura em poucos cliques",
      "Acompanhamento em tempo real",
      "Histórico completo de atendimentos",
    ],
  },
  {
    id: 3,
    title: "Vistorias Digitais",
    description: "Registre patologias, faça vistorias e documente tudo com fotos e relatórios profissionais.",
    icon: "camera.fill",
    color: "#6366f1",
    features: [
      "Registro fotográfico",
      "Laudos técnicos",
      "Exportação em PDF",
    ],
  },
  {
    id: 4,
    title: "Comece Agora",
    description: "Experimente gratuitamente por 30 dias. Sem cartão de crédito, sem compromisso. Cancele quando quiser.",
    icon: "star.fill",
    color: "#f59e0b",
    features: [
      "30 dias grátis",
      "Suporte em português",
      "Dados seguros na nuvem",
    ],
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const colors = useColors();
  const [currentStep, setCurrentStep] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const progress = useSharedValue(0);

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      scrollRef.current?.scrollTo({ x: nextStep * SCREEN_WIDTH, animated: true });
      progress.value = withTiming(nextStep / (ONBOARDING_STEPS.length - 1));
    } else {
      // Finalizar onboarding
      router.replace("/plans");
    }
  };

  const handleSkip = () => {
    router.replace("/(tabs)");
  };

  const handleScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const step = Math.round(offsetX / SCREEN_WIDTH);
    if (step !== currentStep && step >= 0 && step < ONBOARDING_STEPS.length) {
      setCurrentStep(step);
      progress.value = withTiming(step / (ONBOARDING_STEPS.length - 1));
    }
  };

  const progressStyle = useAnimatedStyle(() => ({
    width: `${interpolate(progress.value, [0, 1], [25, 100])}%`,
  }));

  const step = ONBOARDING_STEPS[currentStep];
  const isLastStep = currentStep === ONBOARDING_STEPS.length - 1;

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <Animated.View
              style={[styles.progressFill, { backgroundColor: colors.primary }, progressStyle]}
            />
          </View>
          
          {!isLastStep && (
            <Pressable onPress={handleSkip} style={styles.skipButton}>
              <Text style={[styles.skipText, { color: colors.muted }]}>Pular</Text>
            </Pressable>
          )}
        </View>

        {/* Content */}
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScroll}
          scrollEventThrottle={16}
        >
          {ONBOARDING_STEPS.map((item, index) => (
            <View key={item.id} style={[styles.slide, { width: SCREEN_WIDTH }]}>
              <View style={styles.slideContent}>
                {/* Icon */}
                <View style={[styles.iconContainer, { backgroundColor: item.color + "20" }]}>
                  <IconSymbol name={item.icon as any} size={64} color={item.color} />
                </View>

                {/* Title */}
                <Text style={[styles.title, { color: colors.foreground }]}>
                  {item.title}
                </Text>

                {/* Description */}
                <Text style={[styles.description, { color: colors.muted }]}>
                  {item.description}
                </Text>

                {/* Features */}
                <View style={styles.features}>
                  {item.features.map((feature, featureIndex) => (
                    <View key={featureIndex} style={styles.featureItem}>
                      <View style={[styles.featureCheck, { backgroundColor: item.color }]}>
                        <IconSymbol name="checkmark" size={14} color="#fff" />
                      </View>
                      <Text style={[styles.featureText, { color: colors.foreground }]}>
                        {feature}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          {/* Dots */}
          <View style={styles.dots}>
            {ONBOARDING_STEPS.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  {
                    backgroundColor: index === currentStep ? step.color : colors.border,
                    width: index === currentStep ? 24 : 8,
                  },
                ]}
              />
            ))}
          </View>

          {/* Button */}
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              styles.nextButton,
              { backgroundColor: step.color },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={styles.nextButtonText}>
              {isLastStep ? "Começar Agora" : "Continuar"}
            </Text>
            <IconSymbol
              name={isLastStep ? "arrow.right" : "chevron.right"}
              size={20}
              color="#fff"
            />
          </Pressable>

          {/* Trial Info */}
          {isLastStep && (
            <View style={styles.trialInfo}>
              <IconSymbol name="shield.fill" size={16} color={colors.success} />
              <Text style={[styles.trialText, { color: colors.muted }]}>
                Seus dados estão seguros e protegidos
              </Text>
            </View>
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    marginRight: 16,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  skipButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  skipText: {
    fontSize: 16,
    fontWeight: "500",
  },
  slide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  slideContent: {
    alignItems: "center",
    maxWidth: 400,
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 32,
  },
  features: {
    alignSelf: "stretch",
    gap: 16,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  featureCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    fontSize: 16,
    fontWeight: "500",
  },
  footer: {
    padding: 20,
    paddingBottom: 40,
    alignItems: "center",
  },
  dots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 24,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  nextButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: "100%",
    maxWidth: 320,
  },
  nextButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  trialInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
  },
  trialText: {
    fontSize: 14,
  },
});
