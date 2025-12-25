import { ScrollView, Text, View, TouchableOpacity, TextInput, FlatList } from "react-native";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { router } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { MANUALS, MANUAL_CATEGORIES, Manual } from "@/lib/manual-data";





export default function ManualsScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [favorites, setFavorites] = useState<string[]>(["manual-hydraulic", "manual-finishes", "manual-condominium"]);

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const toggleFavorite = (id: string) => {
    handleHaptic();
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const navigateToManual = (id: string) => {
    handleHaptic();
    router.push(`/manual/${id}`);
  };

  const filteredManuals = MANUALS.filter(manual => {
    const matchesSearch = manual.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         manual.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || manual.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const favoriteManuals = MANUALS.filter(m => favorites.includes(m.id));

  const renderManualCard = ({ item }: { item: Manual }) => {
    const isFavorite = favorites.includes(item.id);
    return (
    <TouchableOpacity
      className="bg-surface rounded-xl p-4 border border-border mb-3"
      activeOpacity={0.7}
      onPress={() => navigateToManual(item.id)}
    >
      <View className="flex-row items-start">
        <View className="w-12 h-12 rounded-xl bg-primary/10 items-center justify-center mr-3">
          <IconSymbol name={item.icon} size={24} color={colors.primary} />
        </View>
        <View className="flex-1">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-semibold text-foreground flex-1 mr-2">{item.title}</Text>
            <TouchableOpacity onPress={() => toggleFavorite(item.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <IconSymbol
                name={isFavorite ? "star.fill" : "star"}
                size={20}
                color={isFavorite ? colors.gold : colors.muted}
              />
            </TouchableOpacity>
          </View>
          <Text className="text-sm text-muted mt-1" numberOfLines={2}>{item.description}</Text>
          <View className="flex-row items-center mt-3 gap-4">
            <View className="flex-row items-center">
              <IconSymbol name="doc.fill" size={14} color={colors.muted} />
              <Text className="text-xs text-muted ml-1">{item.pages} páginas</Text>
            </View>
            <View className="flex-row items-center">
              <IconSymbol name="clock.fill" size={14} color={colors.muted} />
              <Text className="text-xs text-muted ml-1">{item.lastUpdate}</Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-6 pt-4 pb-4">
        <Text className="text-2xl font-bold text-foreground">Manuais</Text>
        <Text className="text-sm text-muted mt-1">Consulte os manuais do seu imóvel</Text>
      </View>

      {/* Search Bar */}
      <View className="px-6 mb-4">
        <View className="bg-surface rounded-xl border border-border flex-row items-center px-4 py-3">
          <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
          <TextInput
            className="flex-1 ml-3 text-base text-foreground"
            placeholder="Buscar nos manuais..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <IconSymbol name="xmark" size={18} color={colors.muted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, gap: 8 }}
        className="mb-4"
      >
        {MANUAL_CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category.id}
            className={`flex-row items-center px-4 py-2 rounded-full border ${
              selectedCategory === category.id
                ? "bg-primary border-primary"
                : "bg-surface border-border"
            }`}
            activeOpacity={0.7}
            onPress={() => {
              handleHaptic();
              setSelectedCategory(category.id);
            }}
          >
            <IconSymbol
              name={category.icon}
              size={16}
              color={selectedCategory === category.id ? "#FFFFFF" : colors.muted}
            />
            <Text
              className={`ml-2 text-sm font-medium ${
                selectedCategory === category.id ? "text-white" : "text-muted"
              }`}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Favorites Section */}
        {favoriteManuals.length > 0 && selectedCategory === "all" && searchQuery === "" && (
          <View className="mb-6">
            <View className="flex-row items-center px-6 mb-3">
              <IconSymbol name="star.fill" size={18} color={colors.gold} />
              <Text className="text-lg font-semibold text-foreground ml-2">Favoritos</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 24, gap: 12 }}
            >
              {favoriteManuals.map((manual) => (
                <TouchableOpacity
                  key={manual.id}
                  className="bg-surface rounded-xl p-4 border border-border w-44"
                  activeOpacity={0.7}
                  onPress={handleHaptic}
                >
                  <View className="w-10 h-10 rounded-lg bg-primary/10 items-center justify-center mb-3">
                    <IconSymbol name={manual.icon} size={20} color={colors.primary} />
                  </View>
                  <Text className="text-sm font-semibold text-foreground" numberOfLines={2}>
                    {manual.title}
                  </Text>
                  <Text className="text-xs text-muted mt-1">{manual.pages} páginas</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* All Manuals */}
        <View className="px-6">
          <Text className="text-lg font-semibold text-foreground mb-3">
            {selectedCategory === "all" ? "Todos os Manuais" : MANUAL_CATEGORIES.find(c => c.id === selectedCategory)?.name}
          </Text>
          {filteredManuals.length > 0 ? (
            filteredManuals.map((manual) => (
              <View key={manual.id}>{renderManualCard({ item: manual })}</View>
            ))
          ) : (
            <View className="items-center py-12">
              <IconSymbol name="magnifyingglass" size={48} color={colors.muted} />
              <Text className="text-base text-muted mt-4">Nenhum manual encontrado</Text>
              <Text className="text-sm text-muted mt-1">Tente ajustar sua busca ou filtros</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
