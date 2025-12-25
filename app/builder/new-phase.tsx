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

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Categorias de etapas de obra
const PHASE_CATEGORIES = [
  { id: "foundation", name: "Fundação", icon: "square.stack.3d.down.right.fill" },
  { id: "structure", name: "Estrutura", icon: "building.2.fill" },
  { id: "masonry", name: "Alvenaria", icon: "rectangle.stack.fill" },
  { id: "hydraulic", name: "Instalações Hidráulicas", icon: "drop.fill" },
  { id: "electrical", name: "Instalações Elétricas", icon: "bolt.fill" },
  { id: "coating", name: "Revestimentos", icon: "square.fill" },
  { id: "finishing", name: "Acabamentos", icon: "paintbrush.fill" },
  { id: "landscaping", name: "Paisagismo", icon: "leaf.fill" },
  { id: "other", name: "Outros", icon: "ellipsis.circle.fill" },
];

// Processos executivos comuns
const COMMON_PROCESSES = {
  foundation: [
    "Locação da obra",
    "Escavação",
    "Concretagem de estacas",
    "Blocos de fundação",
    "Vigas baldrames",
    "Impermeabilização",
  ],
  structure: [
    "Montagem de formas",
    "Armação de pilares",
    "Armação de vigas",
    "Armação de lajes",
    "Concretagem",
    "Desforma",
    "Cura do concreto",
  ],
  hydraulic: [
    "Instalação de tubulação de água fria",
    "Instalação de tubulação de água quente",
    "Instalação de esgoto",
    "Instalação de águas pluviais",
    "Teste de estanqueidade",
    "Instalação de registros",
    "Instalação de louças e metais",
  ],
  electrical: [
    "Passagem de eletrodutos",
    "Passagem de fiação",
    "Instalação de quadros",
    "Instalação de tomadas",
    "Instalação de interruptores",
    "Instalação de luminárias",
    "Teste de circuitos",
  ],
  coating: [
    "Chapisco",
    "Emboço",
    "Reboco",
    "Assentamento de cerâmica",
    "Rejuntamento",
    "Aplicação de porcelanato",
  ],
  finishing: [
    "Pintura de paredes",
    "Pintura de tetos",
    "Instalação de rodapés",
    "Instalação de portas",
    "Instalação de janelas",
    "Instalação de bancadas",
  ],
};

interface PhotoEvidence {
  id: string;
  uri: string;
  description: string;
  timestamp: string;
}

interface ProcessRecord {
  id: string;
  name: string;
  description: string;
  status: "pending" | "in_progress" | "completed";
  photos: PhotoEvidence[];
  notes: string;
  startDate?: string;
  endDate?: string;
}

export default function NewPhaseScreen() {
  const router = useRouter();
  const colors = useColors();
  
  const [selectedProject, setSelectedProject] = useState("proj-001");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [phaseName, setPhaseName] = useState("");
  const [phaseDescription, setPhaseDescription] = useState("");
  const [responsible, setResponsible] = useState("");
  const [startDate, setStartDate] = useState("");
  const [processes, setProcesses] = useState<ProcessRecord[]>([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [expandedProcess, setExpandedProcess] = useState<string | null>(null);

  const handleHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const selectCategory = (categoryId: string) => {
    handleHaptic();
    setSelectedCategory(categoryId);
    const category = PHASE_CATEGORIES.find((c) => c.id === categoryId);
    if (category) {
      setPhaseName(category.name);
    }
    // Pre-populate common processes
    const commonProcesses = COMMON_PROCESSES[categoryId as keyof typeof COMMON_PROCESSES] || [];
    setProcesses(
      commonProcesses.map((name, index) => ({
        id: `proc-${index}`,
        name,
        description: "",
        status: "pending",
        photos: [],
        notes: "",
      }))
    );
  };

  const addProcess = () => {
    handleHaptic();
    const newProcess: ProcessRecord = {
      id: `proc-${Date.now()}`,
      name: "",
      description: "",
      status: "pending",
      photos: [],
      notes: "",
    };
    setProcesses([...processes, newProcess]);
    setExpandedProcess(newProcess.id);
  };

  const updateProcess = (id: string, updates: Partial<ProcessRecord>) => {
    setProcesses(
      processes.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const removeProcess = (id: string) => {
    handleHaptic();
    setProcesses(processes.filter((p) => p.id !== id));
  };

  const pickImage = async (processId: string) => {
    handleHaptic();
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const newPhotos: PhotoEvidence[] = result.assets.map((asset, index) => ({
        id: `photo-${Date.now()}-${index}`,
        uri: asset.uri,
        description: "",
        timestamp: new Date().toISOString(),
      }));

      const process = processes.find((p) => p.id === processId);
      if (process) {
        updateProcess(processId, {
          photos: [...process.photos, ...newPhotos],
        });
      }
    }
  };

  const takePhoto = async (processId: string) => {
    handleHaptic();
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária", "Precisamos de acesso à câmera para tirar fotos.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled) {
      const newPhoto: PhotoEvidence = {
        id: `photo-${Date.now()}`,
        uri: result.assets[0].uri,
        description: "",
        timestamp: new Date().toISOString(),
      };

      const process = processes.find((p) => p.id === processId);
      if (process) {
        updateProcess(processId, {
          photos: [...process.photos, newPhoto],
        });
      }
    }
  };

  const removePhoto = (processId: string, photoId: string) => {
    handleHaptic();
    const process = processes.find((p) => p.id === processId);
    if (process) {
      updateProcess(processId, {
        photos: process.photos.filter((p) => p.id !== photoId),
      });
    }
  };

  const handleSubmit = () => {
    handleHaptic();
    if (!selectedCategory || !phaseName || !responsible) {
      Alert.alert("Campos obrigatórios", "Preencha todos os campos obrigatórios.");
      return;
    }

    // Validate that at least one process has photos
    const processesWithPhotos = processes.filter((p) => p.photos.length > 0);
    if (processesWithPhotos.length === 0) {
      Alert.alert(
        "Fotos obrigatórias",
        "Adicione pelo menos uma foto de evidência em algum processo."
      );
      return;
    }

    Alert.alert(
      "Etapa Registrada",
      `A etapa "${phaseName}" foi registrada com sucesso com ${processes.length} processos e ${processes.reduce((sum, p) => sum + p.photos.length, 0)} fotos.`,
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  const goToNextStep = () => {
    handleHaptic();
    if (currentStep === 1 && !selectedCategory) {
      Alert.alert("Selecione uma categoria", "Escolha a categoria da etapa de obra.");
      return;
    }
    if (currentStep === 2 && (!phaseName || !responsible)) {
      Alert.alert("Campos obrigatórios", "Preencha o nome da etapa e o responsável.");
      return;
    }
    setCurrentStep(currentStep + 1);
  };

  const goToPreviousStep = () => {
    handleHaptic();
    setCurrentStep(currentStep - 1);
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
              Registrar Etapa
            </Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              Passo {currentStep} de 3
            </Text>
          </View>
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressIndicator}>
          {[1, 2, 3].map((step) => (
            <React.Fragment key={step}>
              <View
                style={[
                  styles.progressStep,
                  {
                    backgroundColor:
                      step <= currentStep ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.progressStepText,
                    { color: step <= currentStep ? "#FFFFFF" : colors.muted },
                  ]}
                >
                  {step}
                </Text>
              </View>
              {step < 3 && (
                <View
                  style={[
                    styles.progressLine,
                    {
                      backgroundColor:
                        step < currentStep ? colors.primary : colors.border,
                    },
                  ]}
                />
              )}
            </React.Fragment>
          ))}
        </View>

        {/* Step 1: Category Selection */}
        {currentStep === 1 && (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              Selecione a Categoria
            </Text>
            <Text style={[styles.stepDescription, { color: colors.muted }]}>
              Escolha o tipo de etapa de obra que será registrada
            </Text>

            <View style={styles.categoriesGrid}>
              {PHASE_CATEGORIES.map((category) => (
                <Pressable
                  key={category.id}
                  onPress={() => selectCategory(category.id)}
                  style={({ pressed }) => [
                    styles.categoryCard,
                    {
                      backgroundColor:
                        selectedCategory === category.id
                          ? colors.primary
                          : colors.surface,
                    },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <IconSymbol
                    name={category.icon as any}
                    size={28}
                    color={selectedCategory === category.id ? "#FFFFFF" : colors.primary}
                  />
                  <Text
                    style={[
                      styles.categoryName,
                      {
                        color:
                          selectedCategory === category.id
                            ? "#FFFFFF"
                            : colors.foreground,
                      },
                    ]}
                  >
                    {category.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Step 2: Phase Details */}
        {currentStep === 2 && (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              Detalhes da Etapa
            </Text>
            <Text style={[styles.stepDescription, { color: colors.muted }]}>
              Preencha as informações da etapa de obra
            </Text>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Nome da Etapa *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.surface, color: colors.foreground },
                ]}
                value={phaseName}
                onChangeText={setPhaseName}
                placeholder="Ex: Instalações Hidráulicas - Bloco A"
                placeholderTextColor={colors.muted}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Descrição
              </Text>
              <TextInput
                style={[
                  styles.textArea,
                  { backgroundColor: colors.surface, color: colors.foreground },
                ]}
                value={phaseDescription}
                onChangeText={setPhaseDescription}
                placeholder="Descreva os objetivos e escopo desta etapa..."
                placeholderTextColor={colors.muted}
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Responsável Técnico *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.surface, color: colors.foreground },
                ]}
                value={responsible}
                onChangeText={setResponsible}
                placeholder="Nome do engenheiro ou mestre de obras"
                placeholderTextColor={colors.muted}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Data de Início
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.surface, color: colors.foreground },
                ]}
                value={startDate}
                onChangeText={setStartDate}
                placeholder="DD/MM/AAAA"
                placeholderTextColor={colors.muted}
              />
            </View>
          </View>
        )}

        {/* Step 3: Processes and Photos */}
        {currentStep === 3 && (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              Processos Executivos
            </Text>
            <Text style={[styles.stepDescription, { color: colors.muted }]}>
              Registre os processos e adicione fotos de evidência
            </Text>

            {processes.map((process, index) => (
              <View
                key={process.id}
                style={[styles.processCard, { backgroundColor: colors.surface }]}
              >
                <Pressable
                  onPress={() => {
                    handleHaptic();
                    setExpandedProcess(
                      expandedProcess === process.id ? null : process.id
                    );
                  }}
                  style={styles.processHeader}
                >
                  <View style={styles.processHeaderLeft}>
                    <View
                      style={[
                        styles.processNumber,
                        { backgroundColor: colors.primary + "20" },
                      ]}
                    >
                      <Text style={[styles.processNumberText, { color: colors.primary }]}>
                        {index + 1}
                      </Text>
                    </View>
                    <TextInput
                      style={[styles.processNameInput, { color: colors.foreground }]}
                      value={process.name}
                      onChangeText={(text) => updateProcess(process.id, { name: text })}
                      placeholder="Nome do processo"
                      placeholderTextColor={colors.muted}
                    />
                  </View>
                  <View style={styles.processHeaderRight}>
                    <View style={styles.photoCount}>
                      <IconSymbol name="camera.fill" size={14} color={colors.muted} />
                      <Text style={[styles.photoCountText, { color: colors.muted }]}>
                        {process.photos.length}
                      </Text>
                    </View>
                    <IconSymbol
                      name={expandedProcess === process.id ? "chevron.up" : "chevron.down"}
                      size={18}
                      color={colors.muted}
                    />
                  </View>
                </Pressable>

                {expandedProcess === process.id && (
                  <View style={styles.processExpanded}>
                    <TextInput
                      style={[
                        styles.processNotes,
                        { backgroundColor: colors.background, color: colors.foreground },
                      ]}
                      value={process.notes}
                      onChangeText={(text) => updateProcess(process.id, { notes: text })}
                      placeholder="Observações e detalhes técnicos..."
                      placeholderTextColor={colors.muted}
                      multiline
                      numberOfLines={3}
                    />

                    {/* Status Selection */}
                    <View style={styles.statusSelection}>
                      <Text style={[styles.statusLabel, { color: colors.muted }]}>
                        Status:
                      </Text>
                      {(["pending", "in_progress", "completed"] as const).map((status) => (
                        <Pressable
                          key={status}
                          onPress={() => {
                            handleHaptic();
                            updateProcess(process.id, { status });
                          }}
                          style={[
                            styles.statusOption,
                            {
                              backgroundColor:
                                process.status === status
                                  ? status === "completed"
                                    ? colors.success
                                    : status === "in_progress"
                                    ? colors.primary
                                    : colors.muted
                                  : colors.background,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusOptionText,
                              {
                                color:
                                  process.status === status
                                    ? "#FFFFFF"
                                    : colors.foreground,
                              },
                            ]}
                          >
                            {status === "pending"
                              ? "Pendente"
                              : status === "in_progress"
                              ? "Em Andamento"
                              : "Concluído"}
                          </Text>
                        </Pressable>
                      ))}
                    </View>

                    {/* Photos Section */}
                    <View style={styles.photosSection}>
                      <Text style={[styles.photosLabel, { color: colors.foreground }]}>
                        Fotos de Evidência
                      </Text>
                      <View style={styles.photosGrid}>
                        {process.photos.map((photo) => (
                          <View key={photo.id} style={styles.photoContainer}>
                            <View
                              style={[
                                styles.photoPlaceholder,
                                { backgroundColor: colors.background },
                              ]}
                            >
                              <IconSymbol name="photo.fill" size={24} color={colors.muted} />
                            </View>
                            <Pressable
                              onPress={() => removePhoto(process.id, photo.id)}
                              style={[
                                styles.removePhotoButton,
                                { backgroundColor: colors.error },
                              ]}
                            >
                              <IconSymbol name="xmark" size={12} color="#FFFFFF" />
                            </Pressable>
                          </View>
                        ))}
                        <Pressable
                          onPress={() => takePhoto(process.id)}
                          style={[
                            styles.addPhotoButton,
                            { backgroundColor: colors.primary + "15" },
                          ]}
                        >
                          <IconSymbol name="camera.fill" size={24} color={colors.primary} />
                          <Text style={[styles.addPhotoText, { color: colors.primary }]}>
                            Câmera
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => pickImage(process.id)}
                          style={[
                            styles.addPhotoButton,
                            { backgroundColor: colors.success + "15" },
                          ]}
                        >
                          <IconSymbol name="photo.fill" size={24} color={colors.success} />
                          <Text style={[styles.addPhotoText, { color: colors.success }]}>
                            Galeria
                          </Text>
                        </Pressable>
                      </View>
                    </View>

                    {/* Remove Process */}
                    <Pressable
                      onPress={() => removeProcess(process.id)}
                      style={styles.removeProcessButton}
                    >
                      <IconSymbol name="trash.fill" size={16} color={colors.error} />
                      <Text style={[styles.removeProcessText, { color: colors.error }]}>
                        Remover processo
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            ))}

            {/* Add Process Button */}
            <Pressable
              onPress={addProcess}
              style={[styles.addProcessButton, { borderColor: colors.primary }]}
            >
              <IconSymbol name="plus.circle.fill" size={20} color={colors.primary} />
              <Text style={[styles.addProcessText, { color: colors.primary }]}>
                Adicionar Processo
              </Text>
            </Pressable>
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={[styles.bottomNav, { backgroundColor: colors.background }]}>
        {currentStep > 1 && (
          <Pressable
            onPress={goToPreviousStep}
            style={[styles.navButton, { backgroundColor: colors.surface }]}
          >
            <IconSymbol name="chevron.left" size={20} color={colors.foreground} />
            <Text style={[styles.navButtonText, { color: colors.foreground }]}>
              Voltar
            </Text>
          </Pressable>
        )}
        {currentStep < 3 ? (
          <Pressable
            onPress={goToNextStep}
            style={[
              styles.navButton,
              styles.navButtonPrimary,
              { backgroundColor: colors.primary },
            ]}
          >
            <Text style={[styles.navButtonText, { color: "#FFFFFF" }]}>
              Próximo
            </Text>
            <IconSymbol name="chevron.right" size={20} color="#FFFFFF" />
          </Pressable>
        ) : (
          <Pressable
            onPress={handleSubmit}
            style={[
              styles.navButton,
              styles.navButtonPrimary,
              { backgroundColor: colors.success },
            ]}
          >
            <IconSymbol name="checkmark.circle.fill" size={20} color="#FFFFFF" />
            <Text style={[styles.navButtonText, { color: "#FFFFFF" }]}>
              Registrar Etapa
            </Text>
          </Pressable>
        )}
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
  progressIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  progressStep: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  progressStepText: {
    fontSize: 14,
    fontWeight: "600",
  },
  progressLine: {
    width: 60,
    height: 3,
    borderRadius: 1.5,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 14,
    marginBottom: 24,
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  categoryCard: {
    width: "31%",
    aspectRatio: 1,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    gap: 8,
  },
  categoryName: {
    fontSize: 11,
    fontWeight: "500",
    textAlign: "center",
  },
  formGroup: {
    marginBottom: 20,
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
  processCard: {
    borderRadius: 14,
    marginBottom: 12,
    overflow: "hidden",
  },
  processHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  processHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  processNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  processNumberText: {
    fontSize: 14,
    fontWeight: "600",
  },
  processNameInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  processHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  photoCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  photoCountText: {
    fontSize: 13,
  },
  processExpanded: {
    padding: 14,
    paddingTop: 0,
  },
  processNotes: {
    padding: 12,
    borderRadius: 10,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: "top",
    marginBottom: 12,
  },
  statusSelection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
    flexWrap: "wrap",
  },
  statusLabel: {
    fontSize: 13,
    marginRight: 4,
  },
  statusOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusOptionText: {
    fontSize: 12,
    fontWeight: "500",
  },
  photosSection: {
    marginBottom: 12,
  },
  photosLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
  },
  photosGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  photoContainer: {
    position: "relative",
  },
  photoPlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  removePhotoButton: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  addPhotoButton: {
    width: 70,
    height: 70,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  addPhotoText: {
    fontSize: 10,
    fontWeight: "500",
  },
  removeProcessButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
  },
  removeProcessText: {
    fontSize: 13,
    fontWeight: "500",
  },
  addProcessButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: "dashed",
  },
  addProcessText: {
    fontSize: 15,
    fontWeight: "600",
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  navButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 14,
    gap: 8,
  },
  navButtonPrimary: {
    flex: 2,
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
