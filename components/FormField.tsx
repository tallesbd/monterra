import { View, Text, TextInput, StyleSheet, TextInputProps } from "react-native";
import { HelpIcon } from "./HelpIcon";
import { useColors } from "@/hooks/use-colors";

interface FormFieldProps extends TextInputProps {
  label: string;
  help?: {
    title: string;
    description: string;
    examples: string[];
  };
  error?: string;
  required?: boolean;
}

/**
 * Componente de campo de formulário com label, ajuda contextual e validação
 * 
 * @example
 * ```tsx
 * <FormField
 *   label="Título do Chamado"
 *   help={HELP_TEXTS.ticket.title}
 *   value={title}
 *   onChangeText={setTitle}
 *   placeholder="Ex: Vazamento no banheiro"
 *   required
 * />
 * ```
 */
export function FormField({
  label,
  help,
  error,
  required,
  style,
  ...inputProps
}: FormFieldProps) {
  const colors = useColors();

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {label}
          </Text>
          {required && (
            <Text style={[styles.required, { color: colors.error }]}>*</Text>
          )}
        </View>
        {help && (
          <HelpIcon
            title={help.title}
            description={help.description}
            examples={help.examples}
            size={18}
          />
        )}
      </View>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.error : colors.border,
            color: colors.foreground,
          },
          style,
        ]}
        placeholderTextColor={colors.muted}
        {...inputProps}
      />

      {error && (
        <Text style={[styles.error, { color: colors.error }]}>
          {error}
        </Text>
      )}
    </View>
  );
}

interface FormTextAreaProps extends FormFieldProps {
  numberOfLines?: number;
}

/**
 * Componente de área de texto com label e ajuda contextual
 */
export function FormTextArea({
  label,
  help,
  error,
  required,
  numberOfLines = 4,
  style,
  ...inputProps
}: FormTextAreaProps) {
  const colors = useColors();

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {label}
          </Text>
          {required && (
            <Text style={[styles.required, { color: colors.error }]}>*</Text>
          )}
        </View>
        {help && (
          <HelpIcon
            title={help.title}
            description={help.description}
            examples={help.examples}
            size={18}
          />
        )}
      </View>

      <TextInput
        style={[
          styles.input,
          styles.textArea,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.error : colors.border,
            color: colors.foreground,
            minHeight: numberOfLines * 24,
          },
          style,
        ]}
        placeholderTextColor={colors.muted}
        multiline
        numberOfLines={numberOfLines}
        textAlignVertical="top"
        {...inputProps}
      />

      {error && (
        <Text style={[styles.error, { color: colors.error }]}>
          {error}
        </Text>
      )}
    </View>
  );
}

interface FormSelectOption {
  value: string;
  label: string;
}

interface FormSelectProps {
  label: string;
  help?: {
    title: string;
    description: string;
    examples: string[];
  };
  options: FormSelectOption[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
}

/**
 * Componente de seleção com label e ajuda contextual
 */
export function FormSelect({
  label,
  help,
  options,
  value,
  onChange,
  error,
  required,
}: FormSelectProps) {
  const colors = useColors();

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {label}
          </Text>
          {required && (
            <Text style={[styles.required, { color: colors.error }]}>*</Text>
          )}
        </View>
        {help && (
          <HelpIcon
            title={help.title}
            description={help.description}
            examples={help.examples}
            size={18}
          />
        )}
      </View>

      <View style={styles.selectContainer}>
        {options.map((option) => (
          <View
            key={option.value}
            style={[
              styles.selectOption,
              {
                backgroundColor: value === option.value ? colors.primary : colors.surface,
                borderColor: value === option.value ? colors.primary : colors.border,
              },
            ]}
            onTouchEnd={() => onChange(option.value)}
          >
            <Text
              style={[
                styles.selectOptionText,
                { color: value === option.value ? "#fff" : colors.foreground },
              ]}
            >
              {option.label}
            </Text>
          </View>
        ))}
      </View>

      {error && (
        <Text style={[styles.error, { color: colors.error }]}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
  },
  required: {
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  textArea: {
    paddingTop: 14,
  },
  error: {
    fontSize: 13,
    marginTop: 6,
  },
  selectContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  selectOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  selectOptionText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
