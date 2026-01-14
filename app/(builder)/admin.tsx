import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Dados simulados de solicitações de acesso
const MOCK_ACCESS_REQUESTS = [
  {
    id: "1",
    fullName: "João Silva",
    email: "joao.silva@email.com",
    cpf: "123.456.789-00",
    phone: "(11) 99999-1234",
    development: "Edifício Aurora",
    unitNumber: "1502",
    status: "pending",
    createdAt: "2026-01-12T10:30:00Z",
  },
  {
    id: "2",
    fullName: "Maria Santos",
    email: "maria.santos@email.com",
    cpf: "987.654.321-00",
    phone: "(11) 98888-5678",
    development: "Residencial Sol Nascente",
    unitNumber: "304",
    status: "pending",
    createdAt: "2026-01-11T14:15:00Z",
  },
];

// Dados simulados de usuários aprovados
const MOCK_APPROVED_USERS = [
  {
    id: "u1",
    fullName: "Carlos Oliveira",
    email: "carlos@email.com",
    role: "owner",
    development: "Edifício Aurora",
    unitNumber: "1201",
    approvedAt: "2026-01-10T09:00:00Z",
  },
  {
    id: "u2",
    fullName: "Ana Costa",
    email: "ana@email.com",
    role: "owner",
    development: "Edifício Aurora",
    unitNumber: "801",
    approvedAt: "2026-01-08T16:30:00Z",
  },
];

// Estatísticas simuladas
const MOCK_STATS = {
  totalUsers: 45,
  pendingRequests: 2,
  totalTickets: 128,
  openTickets: 23,
  totalDevelopments: 2,
  totalUnits: 120,
};

type TabType = "overview" | "requests" | "users" | "import" | "settings";

export default function AdminScreen() {
  const router = useRouter();
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [refreshing, setRefreshing] = useState(false);
  const [userSession, setUserSession] = useState<any>(null);
  const [accessRequests, setAccessRequests] = useState(MOCK_ACCESS_REQUESTS);

  useEffect(() => {
    loadUserSession();
  }, []);

  const loadUserSession = async () => {
    try {
      const session = await SecureStore.getItemAsync("user_session");
      if (session) {
        setUserSession(JSON.parse(session));
      }
    } catch (error) {
      console.error("Erro ao carregar sessão:", error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Simular refresh
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleApproveRequest = (requestId: string) => {
    Alert.alert(
      "Aprovar Solicitação",
      "Deseja aprovar esta solicitação de acesso?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Aprovar",
          onPress: () => {
            setAccessRequests((prev) =>
              prev.filter((r) => r.id !== requestId)
            );
            Alert.alert("Sucesso", "Solicitação aprovada! O usuário receberá um email com as instruções de acesso.");
          },
        },
      ]
    );
  };

  const handleRejectRequest = (requestId: string) => {
    Alert.alert(
      "Rejeitar Solicitação",
      "Deseja rejeitar esta solicitação de acesso?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Rejeitar",
          style: "destructive",
          onPress: () => {
            setAccessRequests((prev) =>
              prev.filter((r) => r.id !== requestId)
            );
            Alert.alert("Solicitação rejeitada");
          },
        },
      ]
    );
  };

  const handleImportData = () => {
    router.push("/(builder)/import-data" as any);
  };

  const handleLogout = async () => {
    Alert.alert(
      "Sair",
      "Deseja sair da sua conta?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sair",
          style: "destructive",
          onPress: async () => {
            await SecureStore.deleteItemAsync("user_session");
            router.replace("/login" as any);
          },
        },
      ]
    );
  };

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: "overview", label: "Visão Geral", icon: "chart.bar.fill" },
    { id: "requests", label: "Solicitações", icon: "person.badge.plus" },
    { id: "users", label: "Usuários", icon: "person.2.fill" },
    { id: "import", label: "Importar", icon: "square.and.arrow.down.fill" },
    { id: "settings", label: "Config", icon: "gearshape.fill" },
  ];

  const renderOverview = () => (
    <View className="gap-4">
      {/* Cards de Estatísticas */}
      <View className="flex-row flex-wrap gap-3">
        <View className="flex-1 min-w-[45%] bg-primary/10 rounded-xl p-4 border border-primary/20">
          <IconSymbol name="person.2.fill" size={24} color={colors.primary} />
          <Text className="text-2xl font-bold text-foreground mt-2">
            {MOCK_STATS.totalUsers}
          </Text>
          <Text className="text-xs text-muted">Usuários Ativos</Text>
        </View>
        
        <View className="flex-1 min-w-[45%] bg-warning/10 rounded-xl p-4 border border-warning/20">
          <IconSymbol name="clock.fill" size={24} color={colors.warning} />
          <Text className="text-2xl font-bold text-foreground mt-2">
            {accessRequests.length}
          </Text>
          <Text className="text-xs text-muted">Solicitações Pendentes</Text>
        </View>
        
        <View className="flex-1 min-w-[45%] bg-success/10 rounded-xl p-4 border border-success/20">
          <IconSymbol name="building.2.fill" size={24} color={colors.success} />
          <Text className="text-2xl font-bold text-foreground mt-2">
            {MOCK_STATS.totalDevelopments}
          </Text>
          <Text className="text-xs text-muted">Empreendimentos</Text>
        </View>
        
        <View className="flex-1 min-w-[45%] bg-error/10 rounded-xl p-4 border border-error/20">
          <IconSymbol name="wrench.and.screwdriver.fill" size={24} color={colors.error} />
          <Text className="text-2xl font-bold text-foreground mt-2">
            {MOCK_STATS.openTickets}
          </Text>
          <Text className="text-xs text-muted">Tickets Abertos</Text>
        </View>
      </View>

      {/* Ações Rápidas */}
      <View className="bg-surface rounded-xl p-4 border border-border">
        <Text className="text-base font-bold text-foreground mb-4">Ações Rápidas</Text>
        <View className="gap-3">
          <TouchableOpacity
            onPress={() => setActiveTab("requests")}
            className="flex-row items-center p-3 bg-background rounded-lg border border-border"
          >
            <View className="w-10 h-10 rounded-full bg-warning/10 items-center justify-center">
              <IconSymbol name="person.badge.plus" size={20} color={colors.warning} />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm font-medium text-foreground">
                Aprovar Solicitações
              </Text>
              <Text className="text-xs text-muted">
                {accessRequests.length} pendentes
              </Text>
            </View>
            <IconSymbol name="chevron.right" size={18} color={colors.muted} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleImportData}
            className="flex-row items-center p-3 bg-background rounded-lg border border-border"
          >
            <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
              <IconSymbol name="square.and.arrow.down.fill" size={20} color={colors.primary} />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm font-medium text-foreground">
                Importar Dados
              </Text>
              <Text className="text-xs text-muted">
                Migrar de sistemas legados
              </Text>
            </View>
            <IconSymbol name="chevron.right" size={18} color={colors.muted} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push("/(builder)/branding" as any)}
            className="flex-row items-center p-3 bg-background rounded-lg border border-border"
          >
            <View className="w-10 h-10 rounded-full bg-success/10 items-center justify-center">
              <IconSymbol name="paintbrush.fill" size={20} color={colors.success} />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm font-medium text-foreground">
                Personalizar Marca
              </Text>
              <Text className="text-xs text-muted">
                Logo, cores e identidade
              </Text>
            </View>
            <IconSymbol name="chevron.right" size={18} color={colors.muted} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Últimas Atividades */}
      <View className="bg-surface rounded-xl p-4 border border-border">
        <Text className="text-base font-bold text-foreground mb-4">Últimas Atividades</Text>
        <View className="gap-3">
          {[
            { action: "Novo ticket criado", user: "João Silva", time: "Há 2 horas" },
            { action: "Solicitação de acesso", user: "Maria Santos", time: "Há 5 horas" },
            { action: "Ticket resolvido", user: "Carlos Oliveira", time: "Há 1 dia" },
          ].map((activity, index) => (
            <View key={index} className="flex-row items-center">
              <View className="w-2 h-2 rounded-full bg-primary mr-3" />
              <View className="flex-1">
                <Text className="text-sm text-foreground">{activity.action}</Text>
                <Text className="text-xs text-muted">{activity.user}</Text>
              </View>
              <Text className="text-xs text-muted">{activity.time}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );

  const renderRequests = () => (
    <View className="gap-4">
      {accessRequests.length === 0 ? (
        <View className="bg-surface rounded-xl p-8 border border-border items-center">
          <IconSymbol name="checkmark.circle.fill" size={48} color={colors.success} />
          <Text className="text-base font-medium text-foreground mt-4">
            Nenhuma solicitação pendente
          </Text>
          <Text className="text-sm text-muted text-center mt-2">
            Todas as solicitações de acesso foram processadas
          </Text>
        </View>
      ) : (
        accessRequests.map((request) => (
          <View
            key={request.id}
            className="bg-surface rounded-xl p-4 border border-border"
          >
            <View className="flex-row items-start justify-between mb-3">
              <View className="flex-1">
                <Text className="text-base font-bold text-foreground">
                  {request.fullName}
                </Text>
                <Text className="text-sm text-muted">{request.email}</Text>
              </View>
              <View className="bg-warning/10 px-2 py-1 rounded-full">
                <Text className="text-xs text-warning font-medium">Pendente</Text>
              </View>
            </View>

            <View className="gap-2 mb-4">
              <View className="flex-row">
                <Text className="text-xs text-muted w-24">Empreendimento:</Text>
                <Text className="text-xs text-foreground flex-1">{request.development}</Text>
              </View>
              <View className="flex-row">
                <Text className="text-xs text-muted w-24">Unidade:</Text>
                <Text className="text-xs text-foreground flex-1">{request.unitNumber}</Text>
              </View>
              <View className="flex-row">
                <Text className="text-xs text-muted w-24">CPF:</Text>
                <Text className="text-xs text-foreground flex-1">{request.cpf}</Text>
              </View>
              <View className="flex-row">
                <Text className="text-xs text-muted w-24">Telefone:</Text>
                <Text className="text-xs text-foreground flex-1">{request.phone}</Text>
              </View>
              <View className="flex-row">
                <Text className="text-xs text-muted w-24">Solicitado em:</Text>
                <Text className="text-xs text-foreground flex-1">
                  {new Date(request.createdAt).toLocaleDateString("pt-BR")}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => handleRejectRequest(request.id)}
                className="flex-1 py-3 rounded-lg border border-error items-center"
              >
                <Text className="text-error font-medium text-sm">Rejeitar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleApproveRequest(request.id)}
                className="flex-1 py-3 rounded-lg bg-success items-center"
              >
                <Text className="text-white font-medium text-sm">Aprovar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </View>
  );

  const renderUsers = () => (
    <View className="gap-4">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-base font-bold text-foreground">
          Usuários Aprovados ({MOCK_APPROVED_USERS.length})
        </Text>
        <TouchableOpacity className="flex-row items-center">
          <IconSymbol name="line.3.horizontal.decrease" size={18} color={colors.primary} />
          <Text className="text-primary text-sm ml-1">Filtrar</Text>
        </TouchableOpacity>
      </View>

      {MOCK_APPROVED_USERS.map((user) => (
        <View
          key={user.id}
          className="bg-surface rounded-xl p-4 border border-border"
        >
          <View className="flex-row items-center">
            <View className="w-12 h-12 rounded-full bg-primary/10 items-center justify-center">
              <Text className="text-primary font-bold text-lg">
                {user.fullName.charAt(0)}
              </Text>
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-base font-medium text-foreground">
                {user.fullName}
              </Text>
              <Text className="text-sm text-muted">{user.email}</Text>
              <Text className="text-xs text-muted mt-1">
                {user.development} - Unidade {user.unitNumber}
              </Text>
            </View>
            <View className="bg-success/10 px-2 py-1 rounded-full">
              <Text className="text-xs text-success font-medium">Ativo</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const renderImport = () => (
    <View className="gap-4">
      <View className="bg-surface rounded-xl p-5 border border-border">
        <View className="items-center mb-6">
          <View className="w-16 h-16 rounded-full bg-primary/10 items-center justify-center mb-4">
            <IconSymbol name="square.and.arrow.down.fill" size={32} color={colors.primary} />
          </View>
          <Text className="text-lg font-bold text-foreground text-center">
            Importação de Dados
          </Text>
          <Text className="text-sm text-muted text-center mt-2">
            Migre dados de sistemas legados para o Manual Deluxe
          </Text>
        </View>

        <View className="gap-3">
          <TouchableOpacity
            onPress={handleImportData}
            className="flex-row items-center p-4 bg-background rounded-xl border border-border"
          >
            <View className="w-12 h-12 rounded-lg bg-success/10 items-center justify-center">
              <IconSymbol name="wrench.and.screwdriver.fill" size={24} color={colors.success} />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-base font-medium text-foreground">
                Tickets de Assistência Técnica
              </Text>
              <Text className="text-xs text-muted mt-1">
                Importar chamados e histórico de atendimentos
              </Text>
            </View>
            <IconSymbol name="chevron.right" size={18} color={colors.muted} />
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-row items-center p-4 bg-background rounded-xl border border-border opacity-50"
            disabled
          >
            <View className="w-12 h-12 rounded-lg bg-warning/10 items-center justify-center">
              <IconSymbol name="person.2.fill" size={24} color={colors.warning} />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-base font-medium text-foreground">
                Cadastro de Proprietários
              </Text>
              <Text className="text-xs text-muted mt-1">
                Importar lista de proprietários e unidades
              </Text>
            </View>
            <Text className="text-xs text-muted">Em breve</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-row items-center p-4 bg-background rounded-xl border border-border opacity-50"
            disabled
          >
            <View className="w-12 h-12 rounded-lg bg-primary/10 items-center justify-center">
              <IconSymbol name="building.2.fill" size={24} color={colors.primary} />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-base font-medium text-foreground">
                Dados de Empreendimentos
              </Text>
              <Text className="text-xs text-muted mt-1">
                Importar informações de obras e unidades
              </Text>
            </View>
            <Text className="text-xs text-muted">Em breve</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View className="bg-primary/5 rounded-xl p-4 border border-primary/20">
        <View className="flex-row items-start">
          <IconSymbol name="lightbulb.fill" size={20} color={colors.primary} />
          <View className="ml-3 flex-1">
            <Text className="text-sm font-medium text-foreground mb-1">
              Dica de Importação
            </Text>
            <Text className="text-xs text-muted">
              Antes de importar, faça backup dos dados originais. O sistema validará 
              automaticamente os dados e mostrará um preview antes de confirmar a importação.
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderSettings = () => (
    <View className="gap-4">
      {/* Informações da Conta */}
      <View className="bg-surface rounded-xl p-4 border border-border">
        <Text className="text-base font-bold text-foreground mb-4">Conta ADM</Text>
        <View className="gap-3">
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">Nome:</Text>
            <Text className="text-sm text-foreground">{userSession?.name || "Administrador"}</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">Email:</Text>
            <Text className="text-sm text-foreground">{userSession?.email || "admin@manualdeluxe.com"}</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">Perfil:</Text>
            <Text className="text-sm text-foreground">Administrador</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">Construtora:</Text>
            <Text className="text-sm text-foreground">{userSession?.builderId || "PILOTO-001"}</Text>
          </View>
        </View>
      </View>

      {/* Configurações */}
      <View className="bg-surface rounded-xl p-4 border border-border">
        <Text className="text-base font-bold text-foreground mb-4">Configurações</Text>
        <View className="gap-3">
          <TouchableOpacity
            onPress={() => router.push("/(builder)/branding" as any)}
            className="flex-row items-center py-3 border-b border-border"
          >
            <IconSymbol name="paintbrush.fill" size={20} color={colors.foreground} />
            <Text className="text-sm text-foreground ml-3 flex-1">Personalização de Marca</Text>
            <IconSymbol name="chevron.right" size={18} color={colors.muted} />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center py-3 border-b border-border">
            <IconSymbol name="bell.fill" size={20} color={colors.foreground} />
            <Text className="text-sm text-foreground ml-3 flex-1">Notificações</Text>
            <IconSymbol name="chevron.right" size={18} color={colors.muted} />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center py-3 border-b border-border">
            <IconSymbol name="shield.fill" size={20} color={colors.foreground} />
            <Text className="text-sm text-foreground ml-3 flex-1">Segurança</Text>
            <IconSymbol name="chevron.right" size={18} color={colors.muted} />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center py-3">
            <IconSymbol name="doc.text.fill" size={20} color={colors.foreground} />
            <Text className="text-sm text-foreground ml-3 flex-1">Logs de Auditoria</Text>
            <IconSymbol name="chevron.right" size={18} color={colors.muted} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Botão Sair */}
      <TouchableOpacity
        onPress={handleLogout}
        className="bg-error/10 rounded-xl p-4 border border-error/30 flex-row items-center justify-center"
      >
        <IconSymbol name="rectangle.portrait.and.arrow.right" size={20} color={colors.error} />
        <Text className="text-error font-medium ml-2">Sair da Conta</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScreenContainer className="bg-background">
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="px-4 pt-4">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-6">
            <View>
              <Text className="text-2xl font-bold text-foreground">Gestão ADM</Text>
              <Text className="text-sm text-muted">Construtora Piloto</Text>
            </View>
            <View className="flex-row items-center bg-success/10 px-3 py-1.5 rounded-full">
              <View className="w-2 h-2 rounded-full bg-success mr-2" />
              <Text className="text-xs text-success font-medium">Online</Text>
            </View>
          </View>

          {/* Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-6 -mx-4 px-4"
          >
            <View className="flex-row gap-2">
              {tabs.map((tab) => (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  className={`flex-row items-center px-4 py-2.5 rounded-full ${
                    activeTab === tab.id
                      ? "bg-primary"
                      : "bg-surface border border-border"
                  }`}
                >
                  <IconSymbol
                    name={tab.icon as any}
                    size={16}
                    color={activeTab === tab.id ? "#FFFFFF" : colors.foreground}
                  />
                  <Text
                    className={`text-sm font-medium ml-2 ${
                      activeTab === tab.id ? "text-white" : "text-foreground"
                    }`}
                  >
                    {tab.label}
                  </Text>
                  {tab.id === "requests" && accessRequests.length > 0 && (
                    <View className="ml-2 bg-warning rounded-full w-5 h-5 items-center justify-center">
                      <Text className="text-xs text-white font-bold">
                        {accessRequests.length}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Content */}
          {activeTab === "overview" && renderOverview()}
          {activeTab === "requests" && renderRequests()}
          {activeTab === "users" && renderUsers()}
          {activeTab === "import" && renderImport()}
          {activeTab === "settings" && renderSettings()}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
