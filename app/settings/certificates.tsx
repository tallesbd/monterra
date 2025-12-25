import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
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
  DigitalCertificate,
  getCertificates,
  saveCertificate,
  removeCertificate,
  validateCertificate,
  formatCpf,
  validateCpf,
  getCertificateAuthorities,
} from "@/lib/digital-signature-service";

type CertificateType = "A1" | "A3";

export default function CertificatesScreen() {
  const router = useRouter();
  const colors = useColors();
  const [certificates, setCertificates] = useState<DigitalCertificate[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Formulário de novo certificado
  const [certType, setCertType] = useState<CertificateType>("A1");
  const [commonName, setCommonName] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [issuer, setIssuer] = useState(getCertificateAuthorities()[0].name);

  useEffect(() => {
    loadCertificates();
  }, []);

  const loadCertificates = async () => {
    setLoading(true);
    const certs = await getCertificates();
    setCertificates(certs);
    setLoading(false);
  };

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleAddCertificate = async () => {
    handleHaptic();
    
    // Validações
    if (!commonName.trim()) {
      Alert.alert("Erro", "Nome completo é obrigatório");
      return;
    }
    
    if (!cpf.trim() || !validateCpf(cpf)) {
      Alert.alert("Erro", "CPF inválido");
      return;
    }
    
    try {
      // Gerar dados do certificado (simulado)
      const now = new Date();
      const validTo = new Date(now);
      validTo.setFullYear(validTo.getFullYear() + (certType === "A1" ? 1 : 3));
      
      const thumbprint = Array.from({ length: 40 }, () => 
        Math.floor(Math.random() * 16).toString(16)
      ).join("").toUpperCase();
      
      const publicKey = `MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA${Math.random().toString(36).substring(2, 50)}`;
      
      const newCert = await saveCertificate({
        type: certType,
        subject: {
          commonName: commonName.trim(),
          cpf: cpf.replace(/\D/g, ""),
          email: email.trim() || undefined,
          organization: organization.trim() || undefined,
          country: "BR",
        },
        issuer: {
          commonName: issuer,
          organization: "ICP-Brasil",
          country: "BR",
        },
        serialNumber: Math.random().toString(36).substring(2, 18).toUpperCase(),
        validFrom: now.toISOString(),
        validTo: validTo.toISOString(),
        thumbprint,
        publicKey,
        isValid: true,
      });
      
      setCertificates([...certificates, newCert]);
      setShowAddModal(false);
      resetForm();
      
      Alert.alert("Sucesso", "Certificado adicionado com sucesso!");
    } catch (error) {
      Alert.alert("Erro", "Não foi possível adicionar o certificado");
    }
  };

  const handleRemoveCertificate = (cert: DigitalCertificate) => {
    handleHaptic();
    
    Alert.alert(
      "Remover Certificado",
      `Deseja remover o certificado de ${cert.subject.commonName}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: async () => {
            await removeCertificate(cert.id);
            setCertificates(certificates.filter(c => c.id !== cert.id));
          },
        },
      ]
    );
  };

  const resetForm = () => {
    setCertType("A1");
    setCommonName("");
    setCpf("");
    setEmail("");
    setOrganization("");
    setIssuer(getCertificateAuthorities()[0].name);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("pt-BR");
  };

  const isExpired = (validTo: string) => {
    return new Date(validTo) < new Date();
  };

  const renderCertificateCard = (cert: DigitalCertificate) => {
    const expired = isExpired(cert.validTo);
    
    return (
      <View
        key={cert.id}
        style={[
          styles.certCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.certHeader}>
          <View style={[
            styles.certTypeTag,
            { backgroundColor: cert.type === "A1" ? colors.primary + "20" : colors.success + "20" },
          ]}>
            <Text style={[
              styles.certTypeText,
              { color: cert.type === "A1" ? colors.primary : colors.success },
            ]}>
              {cert.type}
            </Text>
          </View>
          
          <View style={[
            styles.statusTag,
            { backgroundColor: expired ? colors.error + "20" : colors.success + "20" },
          ]}>
            <Text style={[
              styles.statusText,
              { color: expired ? colors.error : colors.success },
            ]}>
              {expired ? "Expirado" : "Válido"}
            </Text>
          </View>
        </View>
        
        <Text style={[styles.certName, { color: colors.foreground }]}>
          {cert.subject.commonName}
        </Text>
        
        <Text style={[styles.certInfo, { color: colors.muted }]}>
          CPF: {formatCpf(cert.subject.cpf || "")}
        </Text>
        
        <Text style={[styles.certInfo, { color: colors.muted }]}>
          Emissor: {cert.issuer.commonName}
        </Text>
        
        <View style={styles.certDates}>
          <Text style={[styles.certDate, { color: colors.muted }]}>
            Válido de: {formatDate(cert.validFrom)}
          </Text>
          <Text style={[styles.certDate, { color: expired ? colors.error : colors.muted }]}>
            Até: {formatDate(cert.validTo)}
          </Text>
        </View>
        
        <View style={styles.certActions}>
          <Pressable
            onPress={() => handleRemoveCertificate(cert)}
            style={({ pressed }) => [
              styles.removeButton,
              { backgroundColor: colors.error + "10" },
              pressed && { opacity: 0.7 },
            ]}
          >
            <IconSymbol name="trash.fill" size={16} color={colors.error} />
            <Text style={[styles.removeText, { color: colors.error }]}>Remover</Text>
          </Pressable>
        </View>
      </View>
    );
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
            <IconSymbol name="chevron.left.forwardslash.chevron.right" size={20} color={colors.foreground} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Certificados Digitais
            </Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              Gerencie seus certificados ICP-Brasil
            </Text>
          </View>
        </View>

        {/* Info Card */}
        <View style={[styles.infoCard, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "30" }]}>
          <IconSymbol name="lock.shield.fill" size={24} color={colors.primary} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoTitle, { color: colors.foreground }]}>
              Assinatura Digital ICP-Brasil
            </Text>
            <Text style={[styles.infoText, { color: colors.muted }]}>
              Seus documentos assinados digitalmente têm validade jurídica em todo o território nacional.
            </Text>
          </View>
        </View>

        {/* Botão Adicionar */}
        <Pressable
          onPress={() => {
            handleHaptic();
            setShowAddModal(true);
          }}
          style={({ pressed }) => [
            styles.addButton,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.9 },
          ]}
        >
          <IconSymbol name="plus.circle.fill" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Adicionar Certificado</Text>
        </Pressable>

        {/* Lista de Certificados */}
        {loading ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Carregando certificados...
            </Text>
          </View>
        ) : certificates.length === 0 ? (
          <View style={styles.emptyState}>
            <IconSymbol name="doc.badge.plus" size={48} color={colors.muted} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              Nenhum certificado
            </Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Adicione um certificado digital para assinar documentos
            </Text>
          </View>
        ) : (
          <View style={styles.certList}>
            {certificates.map(renderCertificateCard)}
          </View>
        )}

        {/* Modal Adicionar Certificado */}
        {showAddModal && (
          <View style={[styles.modal, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                Adicionar Certificado
              </Text>
              <Pressable
                onPress={() => {
                  handleHaptic();
                  setShowAddModal(false);
                  resetForm();
                }}
              >
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.muted} />
              </Pressable>
            </View>

            {/* Tipo de Certificado */}
            <Text style={[styles.label, { color: colors.foreground }]}>
              Tipo de Certificado
            </Text>
            <View style={styles.typeSelector}>
              {(["A1", "A3"] as CertificateType[]).map((type) => (
                <Pressable
                  key={type}
                  onPress={() => {
                    handleHaptic();
                    setCertType(type);
                  }}
                  style={[
                    styles.typeButton,
                    { borderColor: colors.border },
                    certType === type && { backgroundColor: colors.primary, borderColor: colors.primary },
                  ]}
                >
                  <Text style={[
                    styles.typeButtonText,
                    { color: certType === type ? "#FFFFFF" : colors.foreground },
                  ]}>
                    {type}
                  </Text>
                  <Text style={[
                    styles.typeButtonDesc,
                    { color: certType === type ? "rgba(255,255,255,0.8)" : colors.muted },
                  ]}>
                    {type === "A1" ? "Arquivo (1 ano)" : "Token/Cartão (3 anos)"}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Campos do Formulário */}
            <Text style={[styles.label, { color: colors.foreground }]}>
              Nome Completo *
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
              value={commonName}
              onChangeText={setCommonName}
              placeholder="Digite seu nome completo"
              placeholderTextColor={colors.muted}
            />

            <Text style={[styles.label, { color: colors.foreground }]}>
              CPF *
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
              value={cpf}
              onChangeText={setCpf}
              placeholder="000.000.000-00"
              placeholderTextColor={colors.muted}
              keyboardType="numeric"
              maxLength={14}
            />

            <Text style={[styles.label, { color: colors.foreground }]}>
              E-mail
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
              value={email}
              onChangeText={setEmail}
              placeholder="seu@email.com"
              placeholderTextColor={colors.muted}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={[styles.label, { color: colors.foreground }]}>
              Organização
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
              value={organization}
              onChangeText={setOrganization}
              placeholder="Nome da empresa (opcional)"
              placeholderTextColor={colors.muted}
            />

            <Text style={[styles.label, { color: colors.foreground }]}>
              Autoridade Certificadora
            </Text>
            <View style={styles.issuerSelector}>
              {getCertificateAuthorities().map((ca) => (
                <Pressable
                  key={ca.oid}
                  onPress={() => {
                    handleHaptic();
                    setIssuer(ca.name);
                  }}
                  style={[
                    styles.issuerButton,
                    { borderColor: colors.border },
                    issuer === ca.name && { backgroundColor: colors.primary + "20", borderColor: colors.primary },
                  ]}
                >
                  <Text style={[
                    styles.issuerText,
                    { color: issuer === ca.name ? colors.primary : colors.foreground },
                  ]}>
                    {ca.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Botões */}
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => {
                  handleHaptic();
                  setShowAddModal(false);
                  resetForm();
                }}
                style={[styles.cancelButton, { borderColor: colors.border }]}
              >
                <Text style={[styles.cancelText, { color: colors.foreground }]}>
                  Cancelar
                </Text>
              </Pressable>
              
              <Pressable
                onPress={handleAddCertificate}
                style={[styles.saveButton, { backgroundColor: colors.primary }]}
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
  infoCard: {
    flexDirection: "row",
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
    marginBottom: 20,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  infoText: {
    fontSize: 12,
    lineHeight: 18,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    gap: 8,
    marginBottom: 20,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  certList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  certCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  certHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  certTypeTag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  certTypeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  statusTag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  certName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  certInfo: {
    fontSize: 13,
    marginBottom: 4,
  },
  certDates: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  certDate: {
    fontSize: 12,
  },
  certActions: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  removeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  removeText: {
    fontSize: 13,
    fontWeight: "500",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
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
  label: {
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
  typeSelector: {
    flexDirection: "row",
    gap: 12,
  },
  typeButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  typeButtonText: {
    fontSize: 18,
    fontWeight: "700",
  },
  typeButtonDesc: {
    fontSize: 11,
    marginTop: 4,
  },
  issuerSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  issuerButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  issuerText: {
    fontSize: 12,
    fontWeight: "500",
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
