import { useState } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";

export default function PlansScreen() {
  const router = useRouter();
  const colors = useColors();
  const [selectedCycle, setSelectedCycle] = useState<"monthly" | "annual">("annual");
  
  const { data: plansData, isLoading } = trpc.subscriptions.listPlans.useQuery();
  const { data: earlyBirdData } = trpc.subscriptions.checkEarlyBird.useQuery();

  const plans = plansData?.plans || [];
  const isEarlyBird = earlyBirdData?.isEarlyBird || false;
  const spotsRemaining = earlyBirdData?.spotsRemaining || 0;

  const getPrice = (plan: any) => {
    const price = selectedCycle === "monthly" ? plan.priceMonthly : plan.priceAnnual;
    const numPrice = parseFloat(price);
    
    if (isEarlyBird && plan.earlyBirdDiscount) {
      const discount = plan.earlyBirdDiscount / 100;
      return numPrice * (1 - discount);
    }
    
    return numPrice;
  };

  const getOriginalPrice = (plan: any) => {
    const price = selectedCycle === "monthly" ? plan.priceMonthly : plan.priceAnnual;
    return parseFloat(price);
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Escolha seu Plano
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Comece com 30 dias grátis. Cancele quando quiser.
          </Text>
        </View>

        {/* Early Bird Banner */}
        {isEarlyBird && (
          <View style={[styles.earlyBirdBanner, { backgroundColor: colors.primary + "20", borderColor: colors.primary }]}>
            <IconSymbol name="star.fill" size={20} color={colors.primary} />
            <Text style={[styles.earlyBirdText, { color: colors.primary }]}>
              🎉 Oferta de Lançamento! Apenas {spotsRemaining} vagas restantes com até 30% OFF
            </Text>
          </View>
        )}

        {/* Billing Cycle Toggle */}
        <View style={styles.cycleToggle}>
          <Pressable
            onPress={() => setSelectedCycle("monthly")}
            style={({ pressed }) => [
              styles.cycleButton,
              selectedCycle === "monthly" && { backgroundColor: colors.primary },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text
              style={[
                styles.cycleButtonText,
                { color: selectedCycle === "monthly" ? colors.background : colors.muted },
              ]}
            >
              Mensal
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSelectedCycle("annual")}
            style={({ pressed }) => [
              styles.cycleButton,
              selectedCycle === "annual" && { backgroundColor: colors.primary },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text
              style={[
                styles.cycleButtonText,
                { color: selectedCycle === "annual" ? colors.background : colors.muted },
              ]}
            >
              Anual
              <Text style={styles.saveBadge}> (Economize 17%)</Text>
            </Text>
          </Pressable>
        </View>

        {/* Plans */}
        <View style={styles.plansContainer}>
          {plans.map((plan) => {
            const price = getPrice(plan);
            const originalPrice = getOriginalPrice(plan);
            const hasDiscount = isEarlyBird && plan.earlyBirdDiscount > 0;
            const isPopular = plan.type === "professional";

            return (
              <View
                key={plan.id}
                style={[
                  styles.planCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  isPopular && { borderColor: colors.primary, borderWidth: 2 },
                ]}
              >
                {/* Popular Badge */}
                {isPopular && (
                  <View style={[styles.popularBadge, { backgroundColor: colors.primary }]}>
                    <Text style={[styles.popularBadgeText, { color: colors.background }]}>
                      MAIS POPULAR
                    </Text>
                  </View>
                )}

                {/* Plan Name */}
                <Text style={[styles.planName, { color: colors.foreground }]}>
                  {plan.name}
                </Text>

                {/* Plan Description */}
                <Text style={[styles.planDescription, { color: colors.muted }]}>
                  {plan.description}
                </Text>

                {/* Price */}
                <View style={styles.priceContainer}>
                  {hasDiscount && (
                    <Text style={[styles.originalPrice, { color: colors.muted }]}>
                      R$ {originalPrice.toFixed(2)}
                    </Text>
                  )}
                  <View style={styles.priceRow}>
                    <Text style={[styles.price, { color: colors.foreground }]}>
                      R$ {price.toFixed(2)}
                    </Text>
                    <Text style={[styles.pricePeriod, { color: colors.muted }]}>
                      /{selectedCycle === "monthly" ? "mês" : "ano"}
                    </Text>
                  </View>
                  {hasDiscount && (
                    <View style={[styles.discountBadge, { backgroundColor: colors.success + "20" }]}>
                      <Text style={[styles.discountText, { color: colors.success }]}>
                        {plan.earlyBirdDiscount}% OFF
                      </Text>
                    </View>
                  )}
                </View>

                {/* Features */}
                <View style={styles.featuresContainer}>
                  {plan.features.map((feature: string, index: number) => (
                    <View key={index} style={styles.featureItem}>
                      <IconSymbol
                        name="checkmark.circle.fill"
                        size={18}
                        color={colors.success}
                      />
                      <Text style={[styles.featureText, { color: colors.muted }]}>
                        {feature}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* CTA Button */}
                <Pressable
                  onPress={() => {
                    // TODO: Iniciar trial
                    router.push("/(tabs)");
                  }}
                  style={({ pressed }) => [
                    styles.ctaButton,
                    {
                      backgroundColor: isPopular ? colors.primary : colors.surface,
                      borderColor: colors.primary,
                      borderWidth: isPopular ? 0 : 1,
                    },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text
                    style={[
                      styles.ctaButtonText,
                      { color: isPopular ? colors.background : colors.primary },
                    ]}
                  >
                    Iniciar Trial Gratuito
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.muted }]}>
            ✓ Sem cartão de crédito necessário
          </Text>
          <Text style={[styles.footerText, { color: colors.muted }]}>
            ✓ Cancele a qualquer momento
          </Text>
          <Text style={[styles.footerText, { color: colors.muted }]}>
            ✓ Suporte em português
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
  },
  earlyBirdBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
    gap: 12,
  },
  earlyBirdText: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  cycleToggle: {
    flexDirection: "row",
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  cycleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  cycleButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  saveBadge: {
    fontSize: 12,
  },
  plansContainer: {
    gap: 20,
  },
  planCard: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
  },
  popularBadge: {
    position: "absolute",
    top: -12,
    alignSelf: "center",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  popularBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  planName: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
  },
  planDescription: {
    fontSize: 14,
    marginBottom: 20,
  },
  priceContainer: {
    marginBottom: 24,
  },
  originalPrice: {
    fontSize: 16,
    textDecorationLine: "line-through",
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  price: {
    fontSize: 40,
    fontWeight: "700",
  },
  pricePeriod: {
    fontSize: 16,
    marginLeft: 4,
  },
  discountBadge: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  discountText: {
    fontSize: 14,
    fontWeight: "700",
  },
  featuresContainer: {
    gap: 12,
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  featureText: {
    fontSize: 14,
    flex: 1,
  },
  ctaButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  footer: {
    alignItems: "center",
    marginTop: 32,
    gap: 8,
  },
  footerText: {
    fontSize: 14,
  },
});
