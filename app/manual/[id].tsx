import { ScrollView, Text, View, TouchableOpacity, TextInput, Platform } from "react-native";
import { useState, useMemo } from "react";
import { useLocalSearchParams, router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { MANUALS, ManualSection, ManualComponent } from "@/lib/manual-data";

export default function ManualDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [selectedComponent, setSelectedComponent] = useState<ManualComponent | null>(null);

  const manual = useMemo(() => MANUALS.find(m => m.id === id), [id]);

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const toggleSection = (sectionId: string) => {
    handleHaptic();
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text;
    
    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <Text key={i} className="bg-warning/30 text-foreground font-semibold">{part}</Text>
      ) : (
        part
      )
    );
  };

  const filteredSections = useMemo(() => {
    if (!manual || !searchQuery.trim()) return manual?.sections || [];
    
    const query = searchQuery.toLowerCase();
    return manual.sections.filter(section => {
      const titleMatch = section.title.toLowerCase().includes(query);
      const contentMatch = section.content.toLowerCase().includes(query);
      const subsectionMatch = section.subsections?.some(
        sub => sub.title.toLowerCase().includes(query) || sub.content.toLowerCase().includes(query)
      );
      return titleMatch || contentMatch || subsectionMatch;
    });
  }, [manual, searchQuery]);

  if (!manual) {
    return (
      <ScreenContainer className="items-center justify-center">
        <IconSymbol name="exclamationmark.circle.fill" size={48} color={colors.error} />
        <Text className="text-lg text-foreground mt-4">Manual não encontrado</Text>
        <TouchableOpacity
          className="mt-4 bg-primary px-6 py-3 rounded-xl"
          onPress={() => router.back()}
        >
          <Text className="text-white font-semibold">Voltar</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  const renderComponent = (component: ManualComponent) => (
    <TouchableOpacity
      key={component.id}
      className="bg-background rounded-lg p-4 mb-3 border border-border"
      activeOpacity={0.7}
      onPress={() => {
        handleHaptic();
        setSelectedComponent(selectedComponent?.id === component.id ? null : component);
      }}
    >
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-sm font-semibold text-foreground flex-1">{component.name}</Text>
        <IconSymbol
          name={selectedComponent?.id === component.id ? "chevron.up" : "chevron.down"}
          size={16}
          color={colors.muted}
        />
      </View>
      <View className="flex-row items-center">
        <IconSymbol name="location.fill" size={12} color={colors.muted} />
        <Text className="text-xs text-muted ml-1">{component.location}</Text>
      </View>

      {selectedComponent?.id === component.id && (
        <View className="mt-4 pt-4 border-t border-border">
          {/* Brand & Model */}
          {(component.brand || component.model) && (
            <View className="flex-row mb-3">
              {component.brand && (
                <View className="flex-1">
                  <Text className="text-xs text-muted">Marca</Text>
                  <Text className="text-sm text-foreground font-medium">{component.brand}</Text>
                </View>
              )}
              {component.model && (
                <View className="flex-1">
                  <Text className="text-xs text-muted">Modelo</Text>
                  <Text className="text-sm text-foreground font-medium">{component.model}</Text>
                </View>
              )}
            </View>
          )}

          {/* Warranty */}
          {component.warrantyEnd && (
            <View className="bg-success/10 rounded-lg p-3 mb-3 flex-row items-center">
              <IconSymbol name="shield.fill" size={16} color={colors.success} />
              <View className="ml-2">
                <Text className="text-xs text-muted">Garantia até</Text>
                <Text className="text-sm text-success font-medium">{component.warrantyEnd}</Text>
              </View>
            </View>
          )}

          {/* Specifications */}
          {component.specifications && (
            <View className="mb-3">
              <Text className="text-xs font-medium text-foreground mb-2">Especificações</Text>
              {Object.entries(component.specifications).map(([key, value]) => (
                <View key={key} className="flex-row justify-between py-1 border-b border-border/50">
                  <Text className="text-xs text-muted">{key}</Text>
                  <Text className="text-xs text-foreground">{value}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Instructions */}
          {component.instructions && component.instructions.length > 0 && (
            <View className="mb-3">
              <Text className="text-xs font-medium text-foreground mb-2">Instruções</Text>
              {component.instructions.map((instruction, i) => (
                <View key={i} className="flex-row items-start mb-1">
                  <Text className="text-xs text-primary mr-2">•</Text>
                  <Text className="text-xs text-muted flex-1">{instruction}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Tips */}
          {component.tips && component.tips.length > 0 && (
            <View className="bg-gold/10 rounded-lg p-3">
              <View className="flex-row items-center mb-2">
                <IconSymbol name="info.circle.fill" size={14} color={colors.gold} />
                <Text className="text-xs font-medium text-gold ml-1">Dicas</Text>
              </View>
              {component.tips.map((tip, i) => (
                <Text key={i} className="text-xs text-muted mb-1">• {tip}</Text>
              ))}
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );

  const renderSection = (section: ManualSection, level: number = 0) => {
    const isExpanded = expandedSections.includes(section.id);
    const hasContent = section.content || section.components?.length || section.subsections?.length || section.instructions?.length;

    return (
      <View key={section.id} className={level > 0 ? "ml-4" : ""}>
        <TouchableOpacity
          className={`flex-row items-center justify-between py-3 ${level === 0 ? "border-b border-border" : ""}`}
          activeOpacity={0.7}
          onPress={() => toggleSection(section.id)}
        >
          <Text className={`flex-1 ${level === 0 ? "text-base font-semibold" : "text-sm font-medium"} text-foreground`}>
            {highlightText(section.title, searchQuery)}
          </Text>
          {hasContent && (
            <IconSymbol
              name={isExpanded ? "chevron.up" : "chevron.down"}
              size={18}
              color={colors.muted}
            />
          )}
        </TouchableOpacity>

        {isExpanded && hasContent && (
          <View className="py-3">
            {/* Content */}
            {section.content && (
              <Text className="text-sm text-muted leading-relaxed mb-4">
                {highlightText(section.content, searchQuery)}
              </Text>
            )}

            {/* Instructions */}
            {section.instructions && section.instructions.length > 0 && (
              <View className="mb-4">
                {section.instructions.map((instruction, i) => (
                  <View key={i} className="flex-row items-start mb-2">
                    <View className="w-5 h-5 rounded-full bg-primary/10 items-center justify-center mr-2 mt-0.5">
                      <Text className="text-xs text-primary font-medium">{i + 1}</Text>
                    </View>
                    <Text className="text-sm text-muted flex-1">{instruction}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Tips */}
            {section.tips && section.tips.length > 0 && (
              <View className="bg-gold/10 rounded-lg p-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <IconSymbol name="info.circle.fill" size={16} color={colors.gold} />
                  <Text className="text-sm font-medium text-gold ml-2">Dicas</Text>
                </View>
                {section.tips.map((tip, i) => (
                  <Text key={i} className="text-sm text-muted mb-1">• {tip}</Text>
                ))}
              </View>
            )}

            {/* Components */}
            {section.components && section.components.length > 0 && (
              <View className="mb-4">
                <Text className="text-sm font-medium text-foreground mb-3">Componentes</Text>
                {section.components.map(renderComponent)}
              </View>
            )}

            {/* Subsections */}
            {section.subsections && section.subsections.map(sub => renderSection(sub, level + 1))}
          </View>
        )}
      </View>
    );
  };

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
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
          <Text className="text-lg font-semibold text-foreground" numberOfLines={1}>
            {manual.title}
          </Text>
          <Text className="text-xs text-muted">v{manual.version} • {manual.pages} páginas</Text>
        </View>
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
          onPress={handleHaptic}
        >
          <IconSymbol name="star" size={20} color={colors.gold} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View className="px-4 py-3">
        <View className="bg-surface rounded-xl border border-border flex-row items-center px-4 py-3">
          <IconSymbol name="magnifyingglass" size={18} color={colors.muted} />
          <TextInput
            className="flex-1 ml-3 text-base text-foreground"
            placeholder="Buscar neste manual..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <IconSymbol name="xmark" size={16} color={colors.muted} />
            </TouchableOpacity>
          )}
        </View>
        {searchQuery.length > 0 && (
          <Text className="text-xs text-muted mt-2">
            {filteredSections.length} seção(ões) encontrada(s)
          </Text>
        )}
      </View>

      {/* Table of Contents */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
      >
        {/* Manual Info Card */}
        <View className="bg-surface rounded-xl p-4 border border-border mb-4">
          <View className="flex-row items-center mb-3">
            <View className="w-12 h-12 rounded-xl bg-primary/10 items-center justify-center mr-3">
              <IconSymbol name={manual.icon} size={24} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-sm text-muted">Última atualização</Text>
              <Text className="text-base font-medium text-foreground">{manual.lastUpdate}</Text>
            </View>
          </View>
          <Text className="text-sm text-muted">{manual.description}</Text>
        </View>

        {/* Sections */}
        <View className="bg-surface rounded-xl border border-border overflow-hidden">
          <View className="px-4 py-3 border-b border-border">
            <Text className="text-sm font-semibold text-foreground">Índice</Text>
          </View>
          <View className="px-4">
            {filteredSections.length > 0 ? (
              filteredSections.map(section => renderSection(section))
            ) : (
              <View className="py-8 items-center">
                <IconSymbol name="magnifyingglass" size={32} color={colors.muted} />
                <Text className="text-sm text-muted mt-2">Nenhum resultado encontrado</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
