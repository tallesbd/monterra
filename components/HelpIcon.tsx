import { useState } from "react";
import { View, Text, Pressable, Modal, StyleSheet } from "react-native";
import { IconSymbol } from "./ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

export interface HelpIconProps {
  /**
   * Título da ajuda
   */
  title: string;
  /**
   * Descrição detalhada
   */
  description: string;
  /**
   * Exemplos práticos (opcional)
   */
  examples?: string[];
  /**
   * Tamanho do ícone
   */
  size?: number;
}

/**
 * Componente de ajuda contextual universal
 * 
 * Uso:
 * ```tsx
 * <HelpIcon
 *   title="Título do Ticket"
 *   description="Descreva brevemente o problema ou solicitação"
 *   examples={[
 *     "Vazamento no banheiro do apto 301",
 *     "Troca de lâmpada no corredor",
 *     "Manutenção preventiva do elevador"
 *   ]}
 * />
 * ```
 */
export function HelpIcon({ title, description, examples, size = 20 }: HelpIconProps) {
  const [visible, setVisible] = useState(false);
  const colors = useColors();

  return (
    <>
      <Pressable
        onPress={() => setVisible(true)}
        style={({ pressed }) => [
          styles.iconButton,
          pressed && { opacity: 0.6 },
        ]}
      >
        <IconSymbol
          name="questionmark.circle"
          size={size}
          color={colors.primary}
        />
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setVisible(false)}
        >
          <Pressable
            style={[styles.modalContent, { backgroundColor: colors.surface }]}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <View style={styles.header}>
              <IconSymbol
                name="lightbulb"
                size={24}
                color={colors.primary}
              />
              <Text
                style={[styles.title, { color: colors.foreground }]}
              >
                {title}
              </Text>
            </View>

            {/* Description */}
            <Text style={[styles.description, { color: colors.muted }]}>
              {description}
            </Text>

            {/* Examples */}
            {examples && examples.length > 0 && (
              <View style={styles.examplesContainer}>
                <Text style={[styles.examplesTitle, { color: colors.foreground }]}>
                  Exemplos:
                </Text>
                {examples.map((example, index) => (
                  <View key={index} style={styles.exampleItem}>
                    <Text style={[styles.exampleBullet, { color: colors.primary }]}>
                      •
                    </Text>
                    <Text style={[styles.exampleText, { color: colors.muted }]}>
                      {example}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Close Button */}
            <Pressable
              onPress={() => setVisible(false)}
              style={({ pressed }) => [
                styles.closeButton,
                { backgroundColor: colors.primary },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text style={[styles.closeButtonText, { color: colors.background }]}>
                Entendi
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    padding: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    flex: 1,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  examplesContainer: {
    marginBottom: 24,
  },
  examplesTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  exampleItem: {
    flexDirection: "row",
    marginBottom: 8,
    paddingLeft: 8,
  },
  exampleBullet: {
    fontSize: 18,
    marginRight: 8,
    fontWeight: "700",
  },
  exampleText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  closeButton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
