import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";

// Componente de Card para estatísticas
function StatCard({
  title,
  value,
  subtitle,
  color,
  icon,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  color: string;
  icon: string;
}) {
  return (
    <View
      className="bg-surface rounded-xl p-6 flex-1 min-w-[200px]"
      style={{ borderLeftWidth: 4, borderLeftColor: color }}
    >
      <Text className="text-muted text-sm mb-1">{title}</Text>
      <Text className="text-foreground text-3xl font-bold">{value}</Text>
      {subtitle && <Text className="text-muted text-xs mt-1">{subtitle}</Text>}
    </View>
  );
}

// Componente de Tabela
function DataTable({
  title,
  columns,
  data,
  onRowPress,
}: {
  title: string;
  columns: { key: string; label: string; width?: number }[];
  data: any[];
  onRowPress?: (item: any) => void;
}) {
  const colors = useColors();

  return (
    <View className="bg-surface rounded-xl overflow-hidden">
      <View className="p-4 border-b border-border">
        <Text className="text-foreground text-lg font-semibold">{title}</Text>
      </View>
      
      {/* Header */}
      <View className="flex-row bg-background/50 px-4 py-3 border-b border-border">
        {columns.map((col) => (
          <Text
            key={col.key}
            className="text-muted text-sm font-medium"
            style={{ flex: col.width || 1 }}
          >
            {col.label}
          </Text>
        ))}
      </View>
      
      {/* Rows */}
      {data.length === 0 ? (
        <View className="p-8 items-center">
          <Text className="text-muted">Nenhum registro encontrado</Text>
        </View>
      ) : (
        data.map((item, index) => (
          <Pressable
            key={item.id || index}
            onPress={() => onRowPress?.(item)}
            style={({ pressed }) => [
              {
                flexDirection: "row",
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderBottomWidth: index < data.length - 1 ? 1 : 0,
                borderBottomColor: colors.border,
                backgroundColor: pressed ? colors.surface : "transparent",
              },
            ]}
          >
            {columns.map((col) => (
              <Text
                key={col.key}
                className="text-foreground text-sm"
                style={{ flex: col.width || 1 }}
                numberOfLines={1}
              >
                {item[col.key] || "-"}
              </Text>
            ))}
          </Pressable>
        ))
      )}
    </View>
  );
}

// Componente de Menu Lateral
function Sidebar({
  activeSection,
  onSectionChange,
  builderName,
}: {
  activeSection: string;
  onSectionChange: (section: string) => void;
  builderName: string;
}) {
  const colors = useColors();
  const { logout } = useAuth();
  const router = useRouter();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "developments", label: "Empreendimentos", icon: "🏗️" },
    { id: "units", label: "Unidades", icon: "🏠" },
    { id: "tickets", label: "Chamados", icon: "🎫" },
    { id: "users", label: "Usuários", icon: "👥" },
    { id: "requests", label: "Solicitações", icon: "📋" },
    { id: "reports", label: "Relatórios", icon: "📈" },
    { id: "settings", label: "Configurações", icon: "⚙️" },
  ];

  return (
    <View
      className="bg-surface border-r border-border"
      style={{ width: 260, height: "100%" }}
    >
      {/* Logo e Nome */}
      <View className="p-6 border-b border-border">
        <Text className="text-primary text-xl font-bold">Manual Deluxe</Text>
        <Text className="text-muted text-sm mt-1">{builderName}</Text>
      </View>

      {/* Menu Items */}
      <ScrollView className="flex-1 py-4">
        {menuItems.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => onSectionChange(item.id)}
            style={({ pressed }) => [
              {
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 24,
                paddingVertical: 12,
                marginHorizontal: 12,
                marginVertical: 2,
                borderRadius: 8,
                backgroundColor:
                  activeSection === item.id
                    ? colors.primary + "20"
                    : pressed
                    ? colors.border
                    : "transparent",
              },
            ]}
          >
            <Text className="text-lg mr-3">{item.icon}</Text>
            <Text
              className={`text-sm ${
                activeSection === item.id
                  ? "text-primary font-semibold"
                  : "text-foreground"
              }`}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Footer */}
      <View className="p-4 border-t border-border">
        <Pressable
          onPress={() => {
            logout();
            router.replace("/");
          }}
          style={({ pressed }) => [
            {
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 8,
              backgroundColor: pressed ? colors.error + "20" : "transparent",
            },
          ]}
        >
          <Text className="text-lg mr-3">🚪</Text>
          <Text className="text-error text-sm">Sair</Text>
        </Pressable>
      </View>
    </View>
  );
}

// Seção Dashboard
function DashboardSection({ stats }: { stats: any }) {
  return (
    <View className="gap-6">
      <Text className="text-foreground text-2xl font-bold">Dashboard</Text>

      {/* Cards de Estatísticas */}
      <View className="flex-row flex-wrap gap-4">
        <StatCard
          title="Empreendimentos"
          value={stats?.totalDevelopments || 0}
          subtitle="Total cadastrado"
          color="#3B82F6"
          icon="🏗️"
        />
        <StatCard
          title="Unidades"
          value={stats?.totalUnits || 0}
          subtitle={`${stats?.occupiedUnits || 0} ocupadas`}
          color="#10B981"
          icon="🏠"
        />
        <StatCard
          title="Solicitações Pendentes"
          value={stats?.pendingRequests || 0}
          subtitle="Aguardando aprovação"
          color="#F59E0B"
          icon="📋"
        />
        <StatCard
          title="Usuários Ativos"
          value={stats?.totalUsers || 0}
          subtitle="Total de usuários"
          color="#8B5CF6"
          icon="👥"
        />
      </View>

      {/* Ações Rápidas */}
      <View className="bg-surface rounded-xl p-6">
        <Text className="text-foreground text-lg font-semibold mb-4">
          Ações Rápidas
        </Text>
        <View className="flex-row flex-wrap gap-3">
          <Pressable
            className="bg-primary px-4 py-2 rounded-lg"
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
          >
            <Text className="text-background font-medium">
              + Novo Empreendimento
            </Text>
          </Pressable>
          <Pressable
            className="bg-primary/10 px-4 py-2 rounded-lg border border-primary"
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
          >
            <Text className="text-primary font-medium">+ Nova Unidade</Text>
          </Pressable>
          <Pressable
            className="bg-primary/10 px-4 py-2 rounded-lg border border-primary"
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
          >
            <Text className="text-primary font-medium">Importar Dados</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

// Seção Empreendimentos
function DevelopmentsSection({
  developments,
  onRefresh,
}: {
  developments: any[];
  onRefresh: () => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    address: "",
    city: "",
    state: "",
    type: "residential" as const,
  });

  const columns = [
    { key: "name", label: "Nome", width: 2 },
    { key: "code", label: "Código", width: 1 },
    { key: "city", label: "Cidade", width: 1 },
    { key: "status", label: "Status", width: 1 },
    { key: "totalUnits", label: "Unidades", width: 0.5 },
  ];

  return (
    <View className="gap-6">
      <View className="flex-row justify-between items-center">
        <Text className="text-foreground text-2xl font-bold">
          Empreendimentos
        </Text>
        <Pressable
          onPress={() => setShowForm(!showForm)}
          className="bg-primary px-4 py-2 rounded-lg"
          style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
        >
          <Text className="text-background font-medium">
            {showForm ? "Cancelar" : "+ Novo"}
          </Text>
        </Pressable>
      </View>

      {showForm && (
        <View className="bg-surface rounded-xl p-6 gap-4">
          <Text className="text-foreground text-lg font-semibold">
            Novo Empreendimento
          </Text>
          <View className="flex-row gap-4">
            <View className="flex-1">
              <Text className="text-muted text-sm mb-1">Nome *</Text>
              <TextInput
                value={formData.name}
                onChangeText={(text) =>
                  setFormData({ ...formData, name: text })
                }
                placeholder="Nome do empreendimento"
                className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
              />
            </View>
            <View className="flex-1">
              <Text className="text-muted text-sm mb-1">Código</Text>
              <TextInput
                value={formData.code}
                onChangeText={(text) =>
                  setFormData({ ...formData, code: text })
                }
                placeholder="Código interno"
                className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
              />
            </View>
          </View>
          <View className="flex-row gap-4">
            <View className="flex-1">
              <Text className="text-muted text-sm mb-1">Cidade</Text>
              <TextInput
                value={formData.city}
                onChangeText={(text) =>
                  setFormData({ ...formData, city: text })
                }
                placeholder="Cidade"
                className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
              />
            </View>
            <View style={{ width: 100 }}>
              <Text className="text-muted text-sm mb-1">UF</Text>
              <TextInput
                value={formData.state}
                onChangeText={(text) =>
                  setFormData({ ...formData, state: text.toUpperCase() })
                }
                placeholder="UF"
                maxLength={2}
                className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
              />
            </View>
          </View>
          <View>
            <Text className="text-muted text-sm mb-1">Endereço</Text>
            <TextInput
              value={formData.address}
              onChangeText={(text) =>
                setFormData({ ...formData, address: text })
              }
              placeholder="Endereço completo"
              className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
            />
          </View>
          <View className="flex-row justify-end gap-3 mt-2">
            <Pressable
              onPress={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg border border-border"
            >
              <Text className="text-foreground">Cancelar</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                // TODO: Salvar empreendimento
                setShowForm(false);
                onRefresh();
              }}
              className="bg-primary px-4 py-2 rounded-lg"
            >
              <Text className="text-background font-medium">Salvar</Text>
            </Pressable>
          </View>
        </View>
      )}

      <DataTable
        title="Lista de Empreendimentos"
        columns={columns}
        data={developments}
      />
    </View>
  );
}

// Seção Solicitações de Acesso
function RequestsSection({
  requests,
  onApprove,
  onReject,
}: {
  requests: any[];
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
}) {
  const colors = useColors();
  const pendingRequests = requests.filter((r) => r.status === "pending");

  return (
    <View className="gap-6">
      <Text className="text-foreground text-2xl font-bold">
        Solicitações de Acesso
      </Text>

      {pendingRequests.length === 0 ? (
        <View className="bg-surface rounded-xl p-8 items-center">
          <Text className="text-muted text-lg">
            Nenhuma solicitação pendente
          </Text>
        </View>
      ) : (
        <View className="gap-4">
          {pendingRequests.map((request) => (
            <View
              key={request.id}
              className="bg-surface rounded-xl p-6 border-l-4"
              style={{ borderLeftColor: colors.warning }}
            >
              <View className="flex-row justify-between items-start">
                <View className="flex-1">
                  <Text className="text-foreground text-lg font-semibold">
                    {request.fullName}
                  </Text>
                  <Text className="text-muted text-sm mt-1">
                    {request.email}
                  </Text>
                  <Text className="text-muted text-sm">
                    CPF: {request.cpf} | Tel: {request.phone || "Não informado"}
                  </Text>
                  <Text className="text-muted text-sm mt-2">
                    Unidade: {request.unitNumber || "Não especificada"} |
                    Perfil: {request.requestedRole}
                  </Text>
                </View>
                <View className="flex-row gap-2">
                  <Pressable
                    onPress={() => onReject(request.id)}
                    className="px-4 py-2 rounded-lg border border-error"
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <Text className="text-error font-medium">Rejeitar</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => onApprove(request.id)}
                    className="bg-success px-4 py-2 rounded-lg"
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <Text className="text-background font-medium">Aprovar</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

export default function DashboardWebScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === "web" && width >= 1024;
  const router = useRouter();
  const colors = useColors();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [activeSection, setActiveSection] = useState("dashboard");
  const [builderId, setBuilderId] = useState<number | null>(null);

  // Buscar construtora do usuário
  const { data: builderData, isLoading: builderLoading } =
    trpc.admin.getBuilderForUser.useQuery(undefined, {
      enabled: isAuthenticated,
    });

  // Buscar estatísticas
  const { data: stats, refetch: refetchStats } =
    trpc.builders.getStats.useQuery(
      { builderId: builderId! },
      { enabled: !!builderId }
    );

  // Buscar empreendimentos
  const { data: developments, refetch: refetchDevelopments } =
    trpc.developments.listByBuilder.useQuery(
      { builderId: builderId! },
      { enabled: !!builderId }
    );

  // Buscar solicitações
  const { data: requests, refetch: refetchRequests } =
    trpc.accessRequests.listByBuilder.useQuery(
      { builderId: builderId! },
      { enabled: !!builderId }
    );

  // Mutations
  const approveMutation = trpc.accessRequests.approve.useMutation({
    onSuccess: () => {
      refetchRequests();
      refetchStats();
    },
  });

  const rejectMutation = trpc.accessRequests.reject.useMutation({
    onSuccess: () => {
      refetchRequests();
      refetchStats();
    },
  });

  useEffect(() => {
    if (builderData?.id) {
      setBuilderId(builderData.id);
    }
  }, [builderData]);

  // Redirecionar para mobile se não for desktop
  if (!isDesktop) {
    return (
      <ScreenContainer className="p-6 items-center justify-center">
        <Text className="text-foreground text-xl font-bold text-center mb-4">
          Acesso Desktop
        </Text>
        <Text className="text-muted text-center mb-6">
          Esta interface é otimizada para desktop. Acesse pelo navegador do
          computador em manualdeluxe.com
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="bg-primary px-6 py-3 rounded-lg"
        >
          <Text className="text-background font-semibold">Voltar</Text>
        </Pressable>
      </ScreenContainer>
    );
  }

  if (authLoading || builderLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-muted mt-4">Carregando...</Text>
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <Text className="text-foreground text-xl font-bold mb-4">
          Acesso Restrito
        </Text>
        <Text className="text-muted mb-6">
          Faça login para acessar o painel administrativo
        </Text>
        <Pressable
          onPress={() => router.push("/login")}
          className="bg-primary px-6 py-3 rounded-lg"
        >
          <Text className="text-background font-semibold">Fazer Login</Text>
        </Pressable>
      </View>
    );
  }

  const builderName = builderData?.name || "Construtora";

  const renderSection = () => {
    switch (activeSection) {
      case "dashboard":
        return <DashboardSection stats={stats} />;
      case "developments":
        return (
          <DevelopmentsSection
            developments={developments || []}
            onRefresh={refetchDevelopments}
          />
        );
      case "requests":
        return (
          <RequestsSection
            requests={requests || []}
            onApprove={(id) => approveMutation.mutate({ id })}
            onReject={(id) => rejectMutation.mutate({ id })}
          />
        );
      default:
        return (
          <View className="items-center justify-center flex-1">
            <Text className="text-muted text-lg">
              Seção em desenvolvimento
            </Text>
          </View>
        );
    }
  };

  return (
    <View className="flex-1 flex-row bg-background">
      {/* Sidebar */}
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        builderName={builderName}
      />

      {/* Main Content */}
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 32 }}>
        {renderSection()}
      </ScrollView>
    </View>
  );
}
