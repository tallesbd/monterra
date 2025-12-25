import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Switch,
  Alert,
  StyleSheet,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import {
  WhatsAppContact,
  WhatsAppPreferences,
  getContacts,
  addContact,
  removeContact,
  getPreferences,
  savePreferences,
  validateBrazilianPhone,
  getMessageStats,
} from "@/lib/whatsapp-service";

export default function WhatsAppSettingsScreen() {
  const router = useRouter();
  const colors = useColors();
  const [contacts, setContacts] = useState<WhatsAppContact[]>([]);
  const [preferences, setPreferences] = useState<WhatsAppPreferences | null>(null);
  const [showAddContact, setShowAddContact] = useState(false);
  const [stats, setStats] = useState<{ total: number; delivered: number } | null>(null);
  
  // Formulário de novo contato
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [contactsData, prefsData, statsData] = await Promise.all([
      getContacts(),
      getPreferences(),
      getMessageStats(),
    ]);
    setContacts(contactsData);
    setPreferences(prefsData);
    setStats({ total: statsData.total, delivered: statsData.delivered });
  };

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleAddContact = async () => {
    handleHaptic();
    
    if (!newName.trim()) {
      Alert.alert("Erro", "Nome é obrigatório");
      return;
    }
    
    if (!validateBrazilianPhone(newPhone)) {
      Alert.alert("Erro", "Número de telefone inválido");
      return;
    }
    
    try {
      const contact = await addContact(newName.trim(), newPhone);
      setContacts([...contacts, contact]);
      setShowAddContact(false);
      setNewName("");
      setNewPhone("");
      Alert.alert("Sucesso", "Contato adicionado com sucesso!");
    } catch (error) {
      Alert.alert("Erro", "Não foi possível adicionar o contato");
    }
  };

  const handleRemoveContact = (contact: WhatsAppContact) => {
    handleHaptic();
    
    Alert.alert(
      "Remover Contato",
      `Deseja remover ${contact.name}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: async () => {
            await removeContact(contact.id);
            setContacts(contacts.filter(c => c.id !== contact.id));
          },
        },
      ]
    );
  };

  const handlePreferenceChange = async (key: keyof WhatsAppPreferences, value: boolean | string) => {
    handleHaptic();
    
    if (!preferences) return;
    
    const updated = { ...preferences, [key]: value };
    setPreferences(updated);
    await savePreferences({ [key]: value });
  };

  const formatPhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length === 11) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    }
    return phone;
  };

  return (
    <ScreenContainer>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => {
              handleHaptic();
              router.back();
            }}
            style={({ pressed }) => [
              styles.backButton,
              { backgroundColor: colors.surface },
              pressed && { opacity: 0.7 },
            ]}
          >
            <IconSymbol name="chevron.left" size={20} color={colors.foreground} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              WhatsApp Business
            </Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              Notificações e mensagens automáticas
            </Text>
          </View>
        </View>

        {/* Stats Card */}
        {stats && (
          <View style={[styles.statsCard, { backgroundColor: "#25D366" + "15", borderColor: "#25D366" + "30" }]}>
            <View style={styles.statsIcon}>
              <IconSymbol name="message.fill" size={32} color="#25D366" />
            </View>
            <View style={styles.statsContent}>
              <Text style={[styles.statsTitle, { color: colors.foreground }]}>
                Mensagens Enviadas
              </Text>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: "#25D366" }]}>{stats.total}</Text>
                  <Text style={[styles.statLabel, { color: colors.muted }]}>Total</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: "#25D366" }]}>{stats.delivered}</Text>
                  <Text style={[styles.statLabel, { color: colors.muted }]}>Entregues</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Ativar/Desativar */}
        {preferences && (
          <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Notificações WhatsApp
              </Text>
            </View>
            
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <Text style={[styles.switchLabel, { color: colors.foreground }]}>
                  Ativar notificações
                </Text>
                <Text style={[styles.switchDesc, { color: colors.muted }]}>
                  Receba atualizações via WhatsApp
                </Text>
              </View>
              <Switch
                value={preferences.enabled}
                onValueChange={(value) => handlePreferenceChange("enabled", value)}
                trackColor={{ false: colors.border, true: "#25D366" }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        )}

        {/* Tipos de Notificação */}
        {preferences && preferences.enabled && (
          <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Tipos de Notificação
              </Text>
            </View>
            
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <IconSymbol name="wrench.and.screwdriver.fill" size={20} color={colors.primary} />
                <Text style={[styles.switchLabel, { color: colors.foreground, marginLeft: 12 }]}>
                  Tickets de Assistência
                </Text>
              </View>
              <Switch
                value={preferences.ticketNotifications}
                onValueChange={(value) => handlePreferenceChange("ticketNotifications", value)}
                trackColor={{ false: colors.border, true: "#25D366" }}
                thumbColor="#FFFFFF"
              />
            </View>
            
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <IconSymbol name="calendar" size={20} color={colors.warning} />
                <Text style={[styles.switchLabel, { color: colors.foreground, marginLeft: 12 }]}>
                  Lembretes de Manutenção
                </Text>
              </View>
              <Switch
                value={preferences.maintenanceReminders}
                onValueChange={(value) => handlePreferenceChange("maintenanceReminders", value)}
                trackColor={{ false: colors.border, true: "#25D366" }}
                thumbColor="#FFFFFF"
              />
            </View>
            
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <IconSymbol name="exclamationmark.triangle.fill" size={20} color={colors.error} />
                <Text style={[styles.switchLabel, { color: colors.foreground, marginLeft: 12 }]}>
                  Alertas de Patologias
                </Text>
              </View>
              <Switch
                value={preferences.pathologyAlerts}
                onValueChange={(value) => handlePreferenceChange("pathologyAlerts", value)}
                trackColor={{ false: colors.border, true: "#25D366" }}
                thumbColor="#FFFFFF"
              />
            </View>
            
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <IconSymbol name="checkmark.circle.fill" size={20} color={colors.success} />
                <Text style={[styles.switchLabel, { color: colors.foreground, marginLeft: 12 }]}>
                  Checklists Concluídos
                </Text>
              </View>
              <Switch
                value={preferences.checklistNotifications}
                onValueChange={(value) => handlePreferenceChange("checklistNotifications", value)}
                trackColor={{ false: colors.border, true: "#25D366" }}
                thumbColor="#FFFFFF"
              />
            </View>
            
            <View style={[styles.switchRow, { borderBottomWidth: 0 }]}>
              <View style={styles.switchInfo}>
                <IconSymbol name="doc.badge.checkmark" size={20} color={colors.primary} />
                <Text style={[styles.switchLabel, { color: colors.foreground, marginLeft: 12 }]}>
                  Documentos Assinados
                </Text>
              </View>
              <Switch
                value={preferences.documentNotifications}
                onValueChange={(value) => handlePreferenceChange("documentNotifications", value)}
                trackColor={{ false: colors.border, true: "#25D366" }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        )}

        {/* Horário de Silêncio */}
        {preferences && preferences.enabled && (
          <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Horário de Silêncio
              </Text>
            </View>
            
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <Text style={[styles.switchLabel, { color: colors.foreground }]}>
                  Ativar horário de silêncio
                </Text>
                <Text style={[styles.switchDesc, { color: colors.muted }]}>
                  Não enviar mensagens neste período
                </Text>
              </View>
              <Switch
                value={preferences.quietHoursEnabled}
                onValueChange={(value) => handlePreferenceChange("quietHoursEnabled", value)}
                trackColor={{ false: colors.border, true: "#25D366" }}
                thumbColor="#FFFFFF"
              />
            </View>
            
            {preferences.quietHoursEnabled && (
              <View style={styles.timeRow}>
                <View style={styles.timeInput}>
                  <Text style={[styles.timeLabel, { color: colors.muted }]}>Início</Text>
                  <TextInput
                    style={[styles.timeField, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border }]}
                    value={preferences.quietHoursStart}
                    onChangeText={(value) => handlePreferenceChange("quietHoursStart", value)}
                    placeholder="22:00"
                    placeholderTextColor={colors.muted}
                  />
                </View>
                <View style={styles.timeInput}>
                  <Text style={[styles.timeLabel, { color: colors.muted }]}>Fim</Text>
                  <TextInput
                    style={[styles.timeField, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border }]}
                    value={preferences.quietHoursEnd}
                    onChangeText={(value) => handlePreferenceChange("quietHoursEnd", value)}
                    placeholder="08:00"
                    placeholderTextColor={colors.muted}
                  />
                </View>
              </View>
            )}
          </View>
        )}

        {/* Contatos */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Contatos para Notificação
            </Text>
            <Pressable
              onPress={() => {
                handleHaptic();
                setShowAddContact(true);
              }}
              style={({ pressed }) => [
                styles.addButton,
                { backgroundColor: "#25D366" },
                pressed && { opacity: 0.9 },
              ]}
            >
              <IconSymbol name="plus" size={16} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Adicionar</Text>
            </Pressable>
          </View>
          
          {contacts.length === 0 ? (
            <View style={styles.emptyContacts}>
              <Text style={[styles.emptyText, { color: colors.muted }]}>
                Nenhum contato cadastrado
              </Text>
            </View>
          ) : (
            contacts.map((contact) => (
              <View key={contact.id} style={[styles.contactRow, { borderBottomColor: colors.border }]}>
                <View style={styles.contactInfo}>
                  <Text style={[styles.contactName, { color: colors.foreground }]}>
                    {contact.name}
                  </Text>
                  <Text style={[styles.contactPhone, { color: colors.muted }]}>
                    {formatPhone(contact.phone)}
                  </Text>
                </View>
                <Pressable
                  onPress={() => handleRemoveContact(contact)}
                  style={({ pressed }) => [pressed && { opacity: 0.7 }]}
                >
                  <IconSymbol name="trash.fill" size={18} color={colors.error} />
                </Pressable>
              </View>
            ))
          )}
        </View>

        {/* Modal Adicionar Contato */}
        {showAddContact && (
          <View style={[styles.modal, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                Adicionar Contato
              </Text>
              <Pressable
                onPress={() => {
                  handleHaptic();
                  setShowAddContact(false);
                  setNewName("");
                  setNewPhone("");
                }}
              >
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.muted} />
              </Pressable>
            </View>
            
            <Text style={[styles.inputLabel, { color: colors.foreground }]}>Nome</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
              value={newName}
              onChangeText={setNewName}
              placeholder="Nome do contato"
              placeholderTextColor={colors.muted}
            />
            
            <Text style={[styles.inputLabel, { color: colors.foreground }]}>Telefone</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
              value={newPhone}
              onChangeText={setNewPhone}
              placeholder="(11) 99999-9999"
              placeholderTextColor={colors.muted}
              keyboardType="phone-pad"
            />
            
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => {
                  handleHaptic();
                  setShowAddContact(false);
                  setNewName("");
                  setNewPhone("");
                }}
                style={[styles.cancelButton, { borderColor: colors.border }]}
              >
                <Text style={[styles.cancelText, { color: colors.foreground }]}>Cancelar</Text>
              </Pressable>
              
              <Pressable
                onPress={handleAddContact}
                style={[styles.saveButton, { backgroundColor: "#25D366" }]}
              >
                <Text style={styles.saveText}>Adicionar</Text>
              </Pressable>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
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
    padding: 16,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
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
  statsCard: {
    flexDirection: "row",
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  statsIcon: {
    marginRight: 16,
  },
  statsContent: {
    flex: 1,
  },
  statsTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: "row",
    gap: 24,
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 11,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  switchInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  switchLabel: {
    fontSize: 15,
  },
  switchDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  timeRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 16,
  },
  timeInput: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 12,
    marginBottom: 6,
  },
  timeField: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 15,
    textAlign: "center",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  emptyContacts: {
    padding: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
  },
  contactRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 15,
    fontWeight: "500",
  },
  contactPhone: {
    fontSize: 13,
    marginTop: 2,
  },
  modal: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 15,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 32,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  cancelText: {
    fontSize: 16,
    fontWeight: "600",
  },
  saveButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  saveText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
