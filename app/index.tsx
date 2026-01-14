import { View, Text, ScrollView, TouchableOpacity, Image, Platform, useWindowDimensions, Linking } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

/**
 * Landing Page - Manual Deluxe
 * Página de apresentação do produto para captação de leads
 */
export default function LandingPage() {
  const router = useRouter();
  const colors = useColors();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === "web" && width >= 1024;
  const isTablet = Platform.OS === "web" && width >= 768;

  // Features do produto
  const features = [
    {
      icon: "doc.text.fill" as const,
      title: "Manuais Digitais",
      description: "Acesse todos os manuais do seu imóvel em formato digital, com busca inteligente e atualizações automáticas.",
      color: "#3B82F6",
    },
    {
      icon: "wrench.and.screwdriver.fill" as const,
      title: "Assistência Técnica",
      description: "Abra chamados de manutenção, acompanhe o status em tempo real e avalie o atendimento.",
      color: "#10B981",
    },
    {
      icon: "shield.fill" as const,
      title: "Dossiê Jurídico",
      description: "Registro completo de todas as interações, com validade jurídica e blockchain.",
      color: "#8B5CF6",
    },
    {
      icon: "bell.fill" as const,
      title: "Alertas Inteligentes",
      description: "Receba notificações sobre manutenções preventivas e vencimento de garantias.",
      color: "#F59E0B",
    },
    {
      icon: "camera.fill" as const,
      title: "Registro As-Built",
      description: "Documentação fotográfica georreferenciada de toda a infraestrutura do imóvel.",
      color: "#EF4444",
    },
    {
      icon: "chart.bar.fill" as const,
      title: "Relatórios Gerenciais",
      description: "Dashboards completos para síndicos e construtoras com métricas em tempo real.",
      color: "#06B6D4",
    },
  ];

  // Planos
  const plans = [
    {
      name: "Starter",
      price: "R$ 49",
      period: "/mês",
      description: "Ideal para proprietários individuais",
      features: ["1 imóvel", "Manuais digitais", "Tickets ilimitados", "Suporte por email"],
      highlighted: false,
    },
    {
      name: "Professional",
      price: "R$ 199",
      period: "/mês",
      description: "Para síndicos e pequenos condomínios",
      features: ["Até 50 unidades", "Dashboard gerencial", "Relatórios avançados", "Suporte prioritário", "API de integração"],
      highlighted: true,
    },
    {
      name: "Enterprise",
      price: "Sob consulta",
      period: "",
      description: "Para construtoras e grandes empreendimentos",
      features: ["Unidades ilimitadas", "White-label", "Implantação dedicada", "SLA garantido", "Treinamento presencial"],
      highlighted: false,
    },
  ];

  // Depoimentos
  const testimonials = [
    {
      name: "Carlos Mendes",
      role: "Síndico - Edifício Grand Palais",
      text: "O Manual Deluxe revolucionou a gestão do nosso condomínio. Reduzimos em 40% o tempo de resposta aos chamados.",
      avatar: "👨‍💼",
    },
    {
      name: "Ana Paula Silva",
      role: "Diretora - Construtora Terrazzas",
      text: "A plataforma nos permite entregar um diferencial competitivo aos nossos clientes. O dossiê jurídico é impecável.",
      avatar: "👩‍💼",
    },
    {
      name: "Roberto Almeida",
      role: "Proprietário - Cobertura 2401",
      text: "Finalmente tenho todos os manuais do meu apartamento organizados e acessíveis no celular.",
      avatar: "👤",
    },
  ];

  const handleAccessApp = () => {
    router.push("/login");
  };

  const handleRequestDemo = () => {
    router.push("/request-access");
  };

  const handleViewPlans = () => {
    router.push("/plans");
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header/Navbar */}
        <View 
          className="flex-row items-center justify-between px-6 py-4 border-b border-border bg-surface"
          style={{ paddingHorizontal: isDesktop ? 80 : 24 }}
        >
          <View className="flex-row items-center gap-3">
            <View className="w-10 h-10 rounded-xl bg-primary items-center justify-center">
              <IconSymbol name="building.2.fill" size={24} color="#fff" />
            </View>
            <Text className="text-xl font-bold text-foreground">Manual Deluxe</Text>
          </View>
          
          <View className="flex-row items-center gap-4">
            {isTablet && (
              <>
                <TouchableOpacity onPress={handleViewPlans}>
                  <Text className="text-foreground font-medium">Planos</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleRequestDemo}>
                  <Text className="text-foreground font-medium">Solicitar Demo</Text>
                </TouchableOpacity>
              </>
            )}
            <TouchableOpacity 
              onPress={handleAccessApp}
              className="bg-primary px-4 py-2 rounded-lg"
            >
              <Text className="text-white font-semibold">Acessar</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero Section */}
        <View 
          className="px-6 py-16 bg-gradient-to-b from-primary/5 to-background"
          style={{ paddingHorizontal: isDesktop ? 80 : 24, paddingVertical: isDesktop ? 80 : 48 }}
        >
          <View className={`${isDesktop ? "flex-row items-center gap-16" : ""}`}>
            <View className={`${isDesktop ? "flex-1" : ""}`}>
              <Text 
                className="text-foreground font-bold mb-4"
                style={{ fontSize: isDesktop ? 48 : 32, lineHeight: isDesktop ? 56 : 40 }}
              >
                Gestão Inteligente para{"\n"}
                <Text className="text-primary">Edifícios de Luxo</Text>
              </Text>
              
              <Text 
                className="text-muted mb-8"
                style={{ fontSize: isDesktop ? 20 : 16, lineHeight: isDesktop ? 32 : 24 }}
              >
                Plataforma completa para proprietários, síndicos e construtoras. 
                Manuais digitais, assistência técnica, dossiê jurídico e muito mais.
              </Text>

              <View className={`flex-row gap-4 ${isDesktop ? "" : "flex-wrap"}`}>
                <TouchableOpacity 
                  onPress={handleAccessApp}
                  className="bg-primary px-6 py-4 rounded-xl"
                  style={{ minWidth: 160 }}
                >
                  <Text className="text-white font-bold text-center text-lg">Acessar App</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  onPress={handleRequestDemo}
                  className="border-2 border-primary px-6 py-4 rounded-xl"
                  style={{ minWidth: 160 }}
                >
                  <Text className="text-primary font-bold text-center text-lg">Solicitar Demo</Text>
                </TouchableOpacity>
              </View>

              {/* Stats */}
              <View className="flex-row gap-8 mt-12">
                <View>
                  <Text className="text-3xl font-bold text-primary">500+</Text>
                  <Text className="text-muted text-sm">Unidades Gerenciadas</Text>
                </View>
                <View>
                  <Text className="text-3xl font-bold text-primary">98%</Text>
                  <Text className="text-muted text-sm">Satisfação</Text>
                </View>
                <View>
                  <Text className="text-3xl font-bold text-primary">24h</Text>
                  <Text className="text-muted text-sm">Tempo Médio Resposta</Text>
                </View>
              </View>
            </View>

            {isDesktop && (
              <View className="flex-1 items-center">
                <View className="w-80 h-[500px] bg-surface rounded-3xl border border-border shadow-xl overflow-hidden">
                  <View className="bg-primary/10 h-16 items-center justify-center">
                    <Text className="text-primary font-bold">Preview do App</Text>
                  </View>
                  <View className="p-6 gap-4">
                    <View className="bg-background rounded-xl p-4 border border-border">
                      <Text className="text-foreground font-semibold">Edifício Grand Palais</Text>
                      <Text className="text-muted text-sm">Cobertura 2401 - Torre Norte</Text>
                    </View>
                    <View className="bg-warning/10 rounded-xl p-4 border border-warning/30">
                      <Text className="text-warning font-semibold">⚠️ Alerta</Text>
                      <Text className="text-muted text-sm">Manutenção de ar-condicionado vence em 5 dias</Text>
                    </View>
                    <View className="bg-success/10 rounded-xl p-4 border border-success/30">
                      <Text className="text-success font-semibold">✓ Ticket Resolvido</Text>
                      <Text className="text-muted text-sm">Reparo hidráulico concluído</Text>
                    </View>
                  </View>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Features Section */}
        <View 
          className="px-6 py-16 bg-surface"
          style={{ paddingHorizontal: isDesktop ? 80 : 24 }}
        >
          <View className="items-center mb-12">
            <Text className="text-3xl font-bold text-foreground mb-4 text-center">
              Tudo que você precisa em um só lugar
            </Text>
            <Text className="text-muted text-center max-w-2xl">
              Uma plataforma completa para gestão de imóveis de alto padrão, 
              desenvolvida com tecnologia de ponta e foco na experiência do usuário.
            </Text>
          </View>

          <View 
            className={`${isDesktop ? "flex-row flex-wrap justify-center" : ""}`}
            style={{ gap: 24 }}
          >
            {features.map((feature, index) => (
              <View 
                key={index}
                className="bg-background rounded-2xl p-6 border border-border"
                style={{ 
                  width: isDesktop ? 360 : "100%",
                  maxWidth: isDesktop ? 380 : undefined,
                  minWidth: isDesktop ? 300 : undefined,
                }}
              >
                <View 
                  className="w-14 h-14 rounded-xl items-center justify-center mb-4"
                  style={{ backgroundColor: `${feature.color}20` }}
                >
                  <IconSymbol name={feature.icon} size={28} color={feature.color} />
                </View>
                <Text className="text-xl font-bold text-foreground mb-2">{feature.title}</Text>
                <Text className="text-muted leading-relaxed">{feature.description}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Plans Section */}
        <View 
          className="px-6 py-16"
          style={{ paddingHorizontal: isDesktop ? 80 : 24 }}
        >
          <View className="items-center mb-12">
            <Text className="text-3xl font-bold text-foreground mb-4 text-center">
              Planos para cada necessidade
            </Text>
            <Text className="text-muted text-center">
              Escolha o plano ideal para você ou sua empresa
            </Text>
          </View>

          <View 
            className={`${isDesktop ? "flex-row justify-center" : ""}`}
            style={{ gap: 24 }}
          >
            {plans.map((plan, index) => (
              <View 
                key={index}
                className={`rounded-2xl p-6 border-2 ${
                  plan.highlighted 
                    ? "bg-primary/5 border-primary" 
                    : "bg-surface border-border"
                }`}
                style={{ 
                  width: isDesktop ? 320 : "100%",
                  marginBottom: isDesktop ? 0 : 16,
                }}
              >
                {plan.highlighted && (
                  <View className="bg-primary rounded-full px-3 py-1 self-start mb-4">
                    <Text className="text-white text-xs font-bold">MAIS POPULAR</Text>
                  </View>
                )}
                <Text className="text-xl font-bold text-foreground">{plan.name}</Text>
                <View className="flex-row items-baseline mt-2 mb-2">
                  <Text className="text-4xl font-bold text-primary">{plan.price}</Text>
                  <Text className="text-muted">{plan.period}</Text>
                </View>
                <Text className="text-muted mb-6">{plan.description}</Text>
                
                <View className="gap-3 mb-6">
                  {plan.features.map((feature, idx) => (
                    <View key={idx} className="flex-row items-center gap-2">
                      <View className="w-5 h-5 rounded-full bg-success/20 items-center justify-center">
                        <Text className="text-success text-xs">✓</Text>
                      </View>
                      <Text className="text-foreground">{feature}</Text>
                    </View>
                  ))}
                </View>

                <TouchableOpacity 
                  onPress={handleViewPlans}
                  className={`py-3 rounded-xl items-center ${
                    plan.highlighted ? "bg-primary" : "bg-surface border border-primary"
                  }`}
                >
                  <Text className={`font-bold ${plan.highlighted ? "text-white" : "text-primary"}`}>
                    {plan.name === "Enterprise" ? "Falar com Vendas" : "Começar Agora"}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* Testimonials Section */}
        <View 
          className="px-6 py-16 bg-surface"
          style={{ paddingHorizontal: isDesktop ? 80 : 24 }}
        >
          <View className="items-center mb-12">
            <Text className="text-3xl font-bold text-foreground mb-4 text-center">
              O que nossos clientes dizem
            </Text>
          </View>

          <View 
            className={`${isDesktop ? "flex-row justify-center" : ""}`}
            style={{ gap: 24 }}
          >
            {testimonials.map((testimonial, index) => (
              <View 
                key={index}
                className="bg-background rounded-2xl p-6 border border-border"
                style={{ 
                  width: isDesktop ? 360 : "100%",
                  marginBottom: isDesktop ? 0 : 16,
                }}
              >
                <Text className="text-4xl mb-4">{testimonial.avatar}</Text>
                <Text className="text-foreground italic mb-4 leading-relaxed">
                  "{testimonial.text}"
                </Text>
                <Text className="text-foreground font-bold">{testimonial.name}</Text>
                <Text className="text-muted text-sm">{testimonial.role}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* CTA Section */}
        <View 
          className="px-6 py-16 bg-primary"
          style={{ paddingHorizontal: isDesktop ? 80 : 24 }}
        >
          <View className="items-center">
            <Text 
              className="text-white font-bold mb-4 text-center"
              style={{ fontSize: isDesktop ? 36 : 28 }}
            >
              Pronto para transformar a gestão do seu imóvel?
            </Text>
            <Text className="text-white/80 text-center mb-8 max-w-xl">
              Junte-se a centenas de proprietários e síndicos que já utilizam o Manual Deluxe.
            </Text>
            
            <View className="flex-row gap-4">
              <TouchableOpacity 
                onPress={handleAccessApp}
                className="bg-white px-8 py-4 rounded-xl"
              >
                <Text className="text-primary font-bold text-lg">Acessar Agora</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                onPress={handleRequestDemo}
                className="border-2 border-white px-8 py-4 rounded-xl"
              >
                <Text className="text-white font-bold text-lg">Solicitar Demo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View 
          className="px-6 py-12 bg-background border-t border-border"
          style={{ paddingHorizontal: isDesktop ? 80 : 24 }}
        >
          <View className={`${isDesktop ? "flex-row justify-between" : ""}`}>
            <View className="mb-8">
              <View className="flex-row items-center gap-3 mb-4">
                <View className="w-10 h-10 rounded-xl bg-primary items-center justify-center">
                  <IconSymbol name="building.2.fill" size={24} color="#fff" />
                </View>
                <Text className="text-xl font-bold text-foreground">Manual Deluxe</Text>
              </View>
              <Text className="text-muted max-w-xs">
                Plataforma integrada para gestão de edifícios de luxo.
              </Text>
            </View>

            {isDesktop && (
              <>
                <View>
                  <Text className="text-foreground font-bold mb-4">Produto</Text>
                  <TouchableOpacity className="mb-2"><Text className="text-muted">Features</Text></TouchableOpacity>
                  <TouchableOpacity className="mb-2"><Text className="text-muted">Planos</Text></TouchableOpacity>
                  <TouchableOpacity className="mb-2"><Text className="text-muted">Integrações</Text></TouchableOpacity>
                </View>
                
                <View>
                  <Text className="text-foreground font-bold mb-4">Empresa</Text>
                  <TouchableOpacity className="mb-2"><Text className="text-muted">Sobre</Text></TouchableOpacity>
                  <TouchableOpacity className="mb-2"><Text className="text-muted">Blog</Text></TouchableOpacity>
                  <TouchableOpacity className="mb-2"><Text className="text-muted">Carreiras</Text></TouchableOpacity>
                </View>
                
                <View>
                  <Text className="text-foreground font-bold mb-4">Suporte</Text>
                  <TouchableOpacity className="mb-2"><Text className="text-muted">Central de Ajuda</Text></TouchableOpacity>
                  <TouchableOpacity className="mb-2"><Text className="text-muted">Contato</Text></TouchableOpacity>
                  <TouchableOpacity className="mb-2"><Text className="text-muted">Status</Text></TouchableOpacity>
                </View>
              </>
            )}
          </View>

          <View className="border-t border-border mt-8 pt-8">
            <Text className="text-muted text-center text-sm">
              © 2026 Manual Deluxe. Todos os direitos reservados.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
