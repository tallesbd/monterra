import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  TextInput,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

interface InvoiceItem {
  id: string;
  name: string;
  quantity: string;
  unitValue: string;
  warrantyYears: string;
  category: string;
}

interface Attachment {
  id: string;
  name: string;
  type: "pdf" | "image";
  uri: string;
}

export default function NewInvoiceScreen() {
  const router = useRouter();
  const colors = useColors();

  // Form state
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [supplierCnpj, setSupplierCnpj] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [project, setProject] = useState("Residencial Luxo Tower");
  const [items, setItems] = useState<InvoiceItem[]>([
    {
      id: "1",
      name: "",
      quantity: "",
      unitValue: "",
      warrantyYears: "",
      category: "",
    },
  ]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [notes, setNotes] = useState("");

  const handleHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const addItem = () => {
    handleHaptic();
    setItems([
      ...items,
      {
        id: `item-${Date.now()}`,
        name: "",
        quantity: "",
        unitValue: "",
        warrantyYears: "",
        category: "",
      },
    ]);
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: string) => {
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const removeItem = (id: string) => {
    handleHaptic();
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  const pickDocument = async () => {
    handleHaptic();
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const newAttachment: Attachment = {
          id: `att-${Date.now()}`,
          name: asset.name,
          type: asset.mimeType?.includes("pdf") ? "pdf" : "image",
          uri: asset.uri,
        };
        setAttachments([...attachments, newAttachment]);
      }
    } catch (error) {
      console.error("Error picking document:", error);
    }
  };

  const takePhoto = async () => {
    handleHaptic();
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária", "Precisamos de acesso à câmera.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled) {
      const newAttachment: Attachment = {
        id: `att-${Date.now()}`,
        name: `NF_${invoiceNumber || "foto"}_${Date.now()}.jpg`,
        type: "image",
        uri: result.assets[0].uri,
      };
      setAttachments([...attachments, newAttachment]);
    }
  };

  const removeAttachment = (id: string) => {
    handleHaptic();
    setAttachments(attachments.filter((att) => att.id !== id));
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => {
      const qty = parseFloat(item.quantity) || 0;
      const value = parseFloat(item.unitValue.replace(",", ".")) || 0;
      return sum + qty * value;
    }, 0);
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const formatCnpj = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 5) return `${numbers.slice(0, 2)}.${numbers.slice(2)}`;
    if (numbers.length <= 8)
      return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5)}`;
    if (numbers.length <= 12)
      return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8)}`;
    return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8, 12)}-${numbers.slice(12, 14)}`;
  };

  const handleSubmit = () => {
    handleHaptic();

    // Validation
    if (!invoiceNumber || !supplierName || !supplierCnpj) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha o número da NF, fornecedor e CNPJ."
      );
      return;
    }

    const validItems = items.filter(
      (item) => item.name && item.quantity && item.warrantyYears
    );
    if (validItems.length === 0) {
      Alert.alert(
        "Itens obrigatórios",
        "Adicione pelo menos um item com nome, quantidade e garantia."
      );
      return;
    }

    if (attachments.length === 0) {
      Alert.alert(
        "Anexo obrigatório",
        "Anexe pelo menos uma cópia da nota fiscal (PDF ou foto)."
      );
      return;
    }

    Alert.alert(
      "Nota Fiscal Registrada",
      `A nota fiscal ${invoiceNumber} foi registrada com sucesso.\n\nFornecedor: ${supplierName}\nItens: ${validItems.length}\nValor Total: ${formatCurrency(calculateTotal())}`,
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => {
              handleHaptic();
              router.back();
            }}
            style={styles.backButton}
          >
            <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
          </Pressable>
          <View style={styles.headerContent}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Nova Nota Fiscal
            </Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              Registre uma NF com garantias de fabricantes
            </Text>
          </View>
        </View>

        {/* Invoice Information */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Dados da Nota Fiscal
          </Text>

          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Número da NF *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.surface, color: colors.foreground },
                ]}
                value={invoiceNumber}
                onChangeText={setInvoiceNumber}
                placeholder="Ex: NF-45678"
                placeholderTextColor={colors.muted}
              />
            </View>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Data de Emissão
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.surface, color: colors.foreground },
                ]}
                value={issueDate}
                onChangeText={setIssueDate}
                placeholder="DD/MM/AAAA"
                placeholderTextColor={colors.muted}
              />
            </View>
          </View>
        </View>

        {/* Supplier Information */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Dados do Fornecedor
          </Text>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              Razão Social *
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.surface, color: colors.foreground },
              ]}
              value={supplierName}
              onChangeText={setSupplierName}
              placeholder="Ex: Daikin Brasil Ltda"
              placeholderTextColor={colors.muted}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              CNPJ *
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.surface, color: colors.foreground },
              ]}
              value={supplierCnpj}
              onChangeText={(text) => setSupplierCnpj(formatCnpj(text))}
              placeholder="00.000.000/0000-00"
              placeholderTextColor={colors.muted}
              keyboardType="numeric"
              maxLength={18}
            />
          </View>
        </View>

        {/* Items Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Itens com Garantia
            </Text>
            <Pressable
              onPress={addItem}
              style={[styles.addButton, { backgroundColor: colors.primary + "15" }]}
            >
              <IconSymbol name="plus" size={18} color={colors.primary} />
              <Text style={[styles.addButtonText, { color: colors.primary }]}>
                Adicionar
              </Text>
            </Pressable>
          </View>

          {items.map((item, index) => (
            <View
              key={item.id}
              style={[styles.itemCard, { backgroundColor: colors.surface }]}
            >
              <View style={styles.itemHeader}>
                <Text style={[styles.itemNumber, { color: colors.primary }]}>
                  Item {index + 1}
                </Text>
                {items.length > 1 && (
                  <Pressable onPress={() => removeItem(item.id)}>
                    <IconSymbol name="trash.fill" size={18} color={colors.error} />
                  </Pressable>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.foreground }]}>
                  Descrição do Produto *
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: colors.background, color: colors.foreground },
                  ]}
                  value={item.name}
                  onChangeText={(text) => updateItem(item.id, "name", text)}
                  placeholder="Ex: Ar-Condicionado Split Inverter 24000 BTUs"
                  placeholderTextColor={colors.muted}
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={[styles.label, { color: colors.foreground }]}>
                    Quantidade *
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      { backgroundColor: colors.background, color: colors.foreground },
                    ]}
                    value={item.quantity}
                    onChangeText={(text) => updateItem(item.id, "quantity", text)}
                    placeholder="0"
                    placeholderTextColor={colors.muted}
                    keyboardType="numeric"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={[styles.label, { color: colors.foreground }]}>
                    Valor Unitário
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      { backgroundColor: colors.background, color: colors.foreground },
                    ]}
                    value={item.unitValue}
                    onChangeText={(text) => updateItem(item.id, "unitValue", text)}
                    placeholder="0,00"
                    placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={[styles.label, { color: colors.foreground }]}>
                    Garantia *
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      { backgroundColor: colors.background, color: colors.foreground },
                    ]}
                    value={item.warrantyYears}
                    onChangeText={(text) => updateItem(item.id, "warrantyYears", text)}
                    placeholder="Anos"
                    placeholderTextColor={colors.muted}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>
          ))}

          {/* Total */}
          <View style={[styles.totalCard, { backgroundColor: colors.primary + "10" }]}>
            <Text style={[styles.totalLabel, { color: colors.primary }]}>
              Valor Total
            </Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>
              {formatCurrency(calculateTotal())}
            </Text>
          </View>
        </View>

        {/* Attachments Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Anexos *
          </Text>
          <Text style={[styles.sectionDescription, { color: colors.muted }]}>
            Anexe a cópia da nota fiscal (PDF ou foto)
          </Text>

          <View style={styles.attachmentsGrid}>
            {attachments.map((attachment) => (
              <View
                key={attachment.id}
                style={[styles.attachmentCard, { backgroundColor: colors.surface }]}
              >
                <IconSymbol
                  name={attachment.type === "pdf" ? "doc.text.fill" : "photo.fill"}
                  size={24}
                  color={colors.primary}
                />
                <Text
                  style={[styles.attachmentName, { color: colors.foreground }]}
                  numberOfLines={1}
                >
                  {attachment.name}
                </Text>
                <Pressable onPress={() => removeAttachment(attachment.id)}>
                  <IconSymbol name="xmark.circle.fill" size={20} color={colors.error} />
                </Pressable>
              </View>
            ))}
          </View>

          <View style={styles.attachmentButtons}>
            <Pressable
              onPress={pickDocument}
              style={[styles.attachButton, { backgroundColor: colors.surface }]}
            >
              <IconSymbol name="doc.text.fill" size={22} color={colors.primary} />
              <Text style={[styles.attachButtonText, { color: colors.foreground }]}>
                Anexar PDF
              </Text>
            </Pressable>
            <Pressable
              onPress={takePhoto}
              style={[styles.attachButton, { backgroundColor: colors.surface }]}
            >
              <IconSymbol name="camera.fill" size={22} color={colors.success} />
              <Text style={[styles.attachButtonText, { color: colors.foreground }]}>
                Tirar Foto
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Observações
          </Text>
          <TextInput
            style={[
              styles.textArea,
              { backgroundColor: colors.surface, color: colors.foreground },
            ]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Informações adicionais sobre a nota fiscal..."
            placeholderTextColor={colors.muted}
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Submit Button */}
      <View style={[styles.bottomNav, { backgroundColor: colors.background }]}>
        <Pressable
          onPress={handleSubmit}
          style={({ pressed }) => [
            styles.submitButton,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.9 },
          ]}
        >
          <IconSymbol name="doc.text.fill" size={22} color="#FFFFFF" />
          <Text style={styles.submitButtonText}>Registrar Nota Fiscal</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 16,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  sectionDescription: {
    fontSize: 14,
    marginBottom: 16,
    marginTop: -8,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  formGroup: {
    marginBottom: 16,
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
  },
  textArea: {
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: "top",
  },
  itemCard: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  itemNumber: {
    fontSize: 14,
    fontWeight: "600",
  },
  totalCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  attachmentsGrid: {
    gap: 10,
    marginBottom: 16,
  },
  attachmentCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    gap: 10,
  },
  attachmentName: {
    flex: 1,
    fontSize: 14,
  },
  attachmentButtons: {
    flexDirection: "row",
    gap: 12,
  },
  attachButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  attachButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 14,
    gap: 10,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
});
