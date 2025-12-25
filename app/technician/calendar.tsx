import { ScrollView, Text, View, TouchableOpacity, Platform, FlatList } from "react-native";
import { useState, useMemo } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
type MaintenanceType = "preventive" | "corrective" | "predictive";
type MaintenanceStatus = "scheduled" | "in_progress" | "completed" | "overdue";

interface CalendarMaintenance {
  id: string;
  title: string;
  property: string;
  location: string;
  type: MaintenanceType;
  status: MaintenanceStatus;
  date: Date;
  time: string;
  duration: string;
  assignedTo: string;
  priority: "low" | "medium" | "high";
}

// Configurações
const TYPE_CONFIG: Record<MaintenanceType, { label: string; color: string; bgColor: string }> = {
  preventive: { label: "Preventiva", color: "primary", bgColor: "bg-primary" },
  corrective: { label: "Corretiva", color: "warning", bgColor: "bg-warning" },
  predictive: { label: "Preditiva", color: "accent", bgColor: "bg-accent" },
};

const STATUS_CONFIG: Record<MaintenanceStatus, { label: string; color: string }> = {
  scheduled: { label: "Agendada", color: "primary" },
  in_progress: { label: "Em Andamento", color: "accent" },
  completed: { label: "Concluída", color: "success" },
  overdue: { label: "Atrasada", color: "error" },
};

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

// Dados de demonstração
const generateDemoMaintenances = (): CalendarMaintenance[] => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  return [
    {
      id: "cal-001",
      title: "Limpeza de caixa d'água",
      property: "Edifício Grand Palais",
      location: "Reservatório Superior",
      type: "preventive",
      status: "scheduled",
      date: new Date(year, month, 28),
      time: "08:00",
      duration: "4h",
      assignedTo: "HidroTech",
      priority: "high",
    },
    {
      id: "cal-002",
      title: "Manutenção de elevadores",
      property: "Edifício Grand Palais",
      location: "Casa de Máquinas",
      type: "preventive",
      status: "in_progress",
      date: new Date(year, month, 25),
      time: "09:00",
      duration: "6h",
      assignedTo: "Atlas Elevadores",
      priority: "high",
    },
    {
      id: "cal-003",
      title: "Inspeção de quadros elétricos",
      property: "Residencial Mont Blanc",
      location: "Subsolo",
      type: "predictive",
      status: "overdue",
      date: new Date(year, month, 15),
      time: "14:00",
      duration: "2h",
      assignedTo: "EletroSafe",
      priority: "high",
    },
    {
      id: "cal-004",
      title: "Teste de sistema de incêndio",
      property: "Torre Lumière",
      location: "Todas as áreas",
      type: "preventive",
      status: "scheduled",
      date: new Date(year, month, 30),
      time: "07:00",
      duration: "8h",
      assignedTo: "FireTech",
      priority: "high",
    },
    {
      id: "cal-005",
      title: "Reparo de infiltração",
      property: "Edifício Grand Palais",
      location: "Apt 1502 - Banheiro",
      type: "corrective",
      status: "scheduled",
      date: new Date(year, month, 26),
      time: "10:00",
      duration: "3h",
      assignedTo: "João Silva",
      priority: "medium",
    },
    {
      id: "cal-006",
      title: "Limpeza de ar-condicionado",
      property: "Residencial Mont Blanc",
      location: "Áreas comuns",
      type: "preventive",
      status: "completed",
      date: new Date(year, month, 20),
      time: "08:00",
      duration: "4h",
      assignedTo: "ClimaFrio",
      priority: "medium",
    },
    {
      id: "cal-007",
      title: "Verificação de bombas",
      property: "Torre Lumière",
      location: "Casa de Bombas",
      type: "preventive",
      status: "scheduled",
      date: new Date(year, month + 1, 5),
      time: "09:00",
      duration: "2h",
      assignedTo: "HidroTech",
      priority: "medium",
    },
  ];
};

export default function CalendarScreen() {
  const colors = useColors();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [maintenances] = useState(generateDemoMaintenances());
  const [viewMode, setViewMode] = useState<"month" | "week">("month");

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const getColorValue = (colorName: string) => {
    const colorMap: Record<string, string> = {
      primary: colors.primary,
      warning: colors.warning,
      success: colors.success,
      accent: colors.accent,
      muted: colors.muted,
      error: colors.error,
    };
    return colorMap[colorName] || colors.primary;
  };

  // Funções de calendário
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const navigateMonth = (direction: number) => {
    handleHaptic();
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
    setSelectedDate(null);
  };

  const goToToday = () => {
    handleHaptic();
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  // Obter manutenções para uma data específica
  const getMaintenancesForDate = (date: Date) => {
    return maintenances.filter(m => 
      m.date.getDate() === date.getDate() &&
      m.date.getMonth() === date.getMonth() &&
      m.date.getFullYear() === date.getFullYear()
    );
  };

  // Gerar dias do calendário
  const calendarDays = useMemo(() => {
    const days: Array<{ date: Date | null; isCurrentMonth: boolean }> = [];
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const prevMonthDays = getDaysInMonth(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));

    // Dias do mês anterior
    for (let i = firstDay - 1; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, prevMonthDays - i);
      days.push({ date, isCurrentMonth: false });
    }

    // Dias do mês atual
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      days.push({ date, isCurrentMonth: true });
    }

    // Dias do próximo mês
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, i);
      days.push({ date, isCurrentMonth: false });
    }

    return days;
  }, [currentDate]);

  // Manutenções do dia selecionado
  const selectedDayMaintenances = useMemo(() => {
    if (!selectedDate) return [];
    return getMaintenancesForDate(selectedDate);
  }, [selectedDate, maintenances]);

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date: Date) => {
    if (!selectedDate) return false;
    return date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear();
  };

  const renderDayCell = (item: { date: Date | null; isCurrentMonth: boolean }, index: number) => {
    if (!item.date) return <View key={index} className="flex-1 aspect-square" />;

    const dayMaintenances = getMaintenancesForDate(item.date);
    const hasOverdue = dayMaintenances.some(m => m.status === "overdue");
    const hasScheduled = dayMaintenances.some(m => m.status === "scheduled" || m.status === "in_progress");

    return (
      <TouchableOpacity
        key={index}
        className={`flex-1 aspect-square items-center justify-center rounded-lg mx-0.5 ${
          isSelected(item.date) ? "bg-primary" : isToday(item.date) ? "bg-primary/20" : ""
        }`}
        activeOpacity={0.7}
        onPress={() => {
          handleHaptic();
          setSelectedDate(item.date);
        }}
      >
        <Text
          className={`text-sm font-medium ${
            isSelected(item.date)
              ? "text-white"
              : !item.isCurrentMonth
              ? "text-muted/50"
              : isToday(item.date)
              ? "text-primary"
              : "text-foreground"
          }`}
        >
          {item.date.getDate()}
        </Text>
        {dayMaintenances.length > 0 && (
          <View className="flex-row gap-0.5 mt-0.5">
            {hasOverdue && (
              <View className="w-1.5 h-1.5 rounded-full bg-error" />
            )}
            {hasScheduled && (
              <View className="w-1.5 h-1.5 rounded-full bg-primary" />
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderMaintenanceCard = ({ item }: { item: CalendarMaintenance }) => {
    const typeConfig = TYPE_CONFIG[item.type];
    const statusConfig = STATUS_CONFIG[item.status];

    return (
      <TouchableOpacity
        className="bg-surface rounded-xl p-4 border border-border mb-3"
        activeOpacity={0.7}
        onPress={() => {
          handleHaptic();
          router.push(`/technician/maintenance/${item.id}` as any);
        }}
      >
        <View className="flex-row items-start justify-between mb-2">
          <View className="flex-1 mr-3">
            <View className="flex-row items-center mb-1">
              <View
                className="w-3 h-3 rounded-full mr-2"
                style={{ backgroundColor: getColorValue(typeConfig.color) }}
              />
              <Text className="text-xs text-muted">{typeConfig.label}</Text>
            </View>
            <Text className="text-sm font-semibold text-foreground">{item.title}</Text>
          </View>
          <View
            className="px-2 py-1 rounded-full"
            style={{ backgroundColor: `${getColorValue(statusConfig.color)}20` }}
          >
            <Text
              className="text-xs font-medium"
              style={{ color: getColorValue(statusConfig.color) }}
            >
              {statusConfig.label}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center mb-2">
          <IconSymbol name="building.2.fill" size={12} color={colors.muted} />
          <Text className="text-xs text-muted ml-1">{item.property}</Text>
        </View>

        <View className="flex-row items-center justify-between pt-2 border-t border-border">
          <View className="flex-row items-center">
            <IconSymbol name="clock.fill" size={12} color={colors.muted} />
            <Text className="text-xs text-muted ml-1">{item.time} • {item.duration}</Text>
          </View>
          <View className="flex-row items-center">
            <IconSymbol name="person.fill" size={12} color={colors.muted} />
            <Text className="text-xs text-muted ml-1">{item.assignedTo}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // Estatísticas do mês
  const monthStats = useMemo(() => {
    const monthMaintenances = maintenances.filter(m =>
      m.date.getMonth() === currentDate.getMonth() &&
      m.date.getFullYear() === currentDate.getFullYear()
    );

    return {
      total: monthMaintenances.length,
      scheduled: monthMaintenances.filter(m => m.status === "scheduled").length,
      inProgress: monthMaintenances.filter(m => m.status === "in_progress").length,
      completed: monthMaintenances.filter(m => m.status === "completed").length,
      overdue: monthMaintenances.filter(m => m.status === "overdue").length,
    };
  }, [maintenances, currentDate]);

  return (
    <ScreenContainer edges={["top", "left", "right"]}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-border">
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-surface items-center justify-center mr-3"
          onPress={() => {
            handleHaptic();
            router.back();
          }}
        >
          <IconSymbol name="chevron.left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-lg font-semibold text-foreground">Calendário</Text>
          <Text className="text-xs text-muted">Manutenções programadas</Text>
        </View>
        <TouchableOpacity
          className="px-3 py-1.5 rounded-full bg-primary/10"
          onPress={goToToday}
        >
          <Text className="text-xs font-medium text-primary">Hoje</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Month Navigation */}
        <View className="flex-row items-center justify-between px-4 py-4">
          <TouchableOpacity
            className="w-10 h-10 rounded-full bg-surface items-center justify-center"
            onPress={() => navigateMonth(-1)}
          >
            <IconSymbol name="chevron.left" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-foreground">
            {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
          </Text>
          <TouchableOpacity
            className="w-10 h-10 rounded-full bg-surface items-center justify-center"
            onPress={() => navigateMonth(1)}
          >
            <IconSymbol name="chevron.right" size={20} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        {/* Month Stats */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12 }}
        >
          <View className="flex-row gap-2">
            <View className="bg-surface rounded-xl px-4 py-2 border border-border">
              <Text className="text-lg font-bold text-foreground">{monthStats.total}</Text>
              <Text className="text-xs text-muted">Total</Text>
            </View>
            {monthStats.overdue > 0 && (
              <View className="bg-error/10 rounded-xl px-4 py-2 border border-error/20">
                <Text className="text-lg font-bold text-error">{monthStats.overdue}</Text>
                <Text className="text-xs text-error">Atrasadas</Text>
              </View>
            )}
            <View className="bg-accent/10 rounded-xl px-4 py-2 border border-accent/20">
              <Text className="text-lg font-bold text-accent">{monthStats.inProgress}</Text>
              <Text className="text-xs text-accent">Em Andamento</Text>
            </View>
            <View className="bg-primary/10 rounded-xl px-4 py-2 border border-primary/20">
              <Text className="text-lg font-bold text-primary">{monthStats.scheduled}</Text>
              <Text className="text-xs text-primary">Agendadas</Text>
            </View>
            <View className="bg-success/10 rounded-xl px-4 py-2 border border-success/20">
              <Text className="text-lg font-bold text-success">{monthStats.completed}</Text>
              <Text className="text-xs text-success">Concluídas</Text>
            </View>
          </View>
        </ScrollView>

        {/* Calendar Grid */}
        <View className="mx-4 bg-surface rounded-xl border border-border p-3 mb-4">
          {/* Weekday Headers */}
          <View className="flex-row mb-2">
            {WEEKDAYS.map((day, index) => (
              <View key={index} className="flex-1 items-center py-2">
                <Text className={`text-xs font-medium ${index === 0 ? "text-error" : "text-muted"}`}>
                  {day}
                </Text>
              </View>
            ))}
          </View>

          {/* Days Grid */}
          <View className="flex-row flex-wrap">
            {calendarDays.map((item, index) => (
              <View key={index} style={{ width: "14.28%" }}>
                {renderDayCell(item, index)}
              </View>
            ))}
          </View>

          {/* Legend */}
          <View className="flex-row items-center justify-center gap-4 mt-3 pt-3 border-t border-border">
            <View className="flex-row items-center">
              <View className="w-2 h-2 rounded-full bg-error mr-1" />
              <Text className="text-xs text-muted">Atrasada</Text>
            </View>
            <View className="flex-row items-center">
              <View className="w-2 h-2 rounded-full bg-primary mr-1" />
              <Text className="text-xs text-muted">Agendada</Text>
            </View>
          </View>
        </View>

        {/* Selected Day Maintenances */}
        {selectedDate && (
          <View className="px-4 pb-6">
            <Text className="text-sm font-medium text-foreground mb-3">
              {selectedDate.getDate()} de {MONTHS[selectedDate.getMonth()]}
              {selectedDayMaintenances.length > 0 && ` • ${selectedDayMaintenances.length} manutenção(ões)`}
            </Text>

            {selectedDayMaintenances.length > 0 ? (
              selectedDayMaintenances.map((item) => (
                <View key={item.id}>
                  {renderMaintenanceCard({ item })}
                </View>
              ))
            ) : (
              <View className="bg-surface rounded-xl p-6 border border-border items-center">
                <IconSymbol name="calendar" size={32} color={colors.muted} />
                <Text className="text-sm text-muted mt-2">Nenhuma manutenção agendada</Text>
                <TouchableOpacity
                  className="mt-3 px-4 py-2 bg-primary rounded-lg"
                  onPress={() => {
                    handleHaptic();
                    router.push("/technician/new-maintenance" as any);
                  }}
                >
                  <Text className="text-sm font-medium text-white">Agendar Manutenção</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* Upcoming Maintenances */}
        {!selectedDate && (
          <View className="px-4 pb-6">
            <Text className="text-sm font-medium text-foreground mb-3">Próximas Manutenções</Text>
            {maintenances
              .filter(m => m.date >= new Date() && m.status !== "completed")
              .sort((a, b) => a.date.getTime() - b.date.getTime())
              .slice(0, 5)
              .map((item) => (
                <View key={item.id}>
                  {renderMaintenanceCard({ item })}
                </View>
              ))}
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
