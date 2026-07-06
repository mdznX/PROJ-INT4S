import { StyleSheet } from "react-native";
import { View, Text, TextInput } from "react-native";

const INPUT_BG = '#F5F5F5';
const INPUT_BORDER = '#E8E8E8';
const LABEL_COLOR = '#36454F';
const ERROR_BG = '#FFF5F5';
const ERROR_BORDER = '#F8D7DA';
const ERROR_TEXT = '#721C24';

export default function LabeledInput({ label, hasError, errorMessage, ...rest }) {
  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, hasError && styles.labelError]}>
        {label || "Não informado"}
      </Text>

      <TextInput
        style={[styles.input, hasError && styles.inputError]}
        placeholderTextColor="#B5B5B5"
        {...rest}
      />

      {hasError && errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginBottom: 14,
  },
  label: {
    marginBottom: 6,
    color: LABEL_COLOR,
    fontSize: 14,
    fontWeight: 600,
  },
  labelError: {
    color: ERROR_TEXT,
  },
  input: {
    backgroundColor: INPUT_BG,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    fontSize: 14,
    color: '#222',
  },
  inputError: {
    backgroundColor: ERROR_BG,
    borderColor: ERROR_BORDER,
    borderWidth: 1.5,
  },
  errorText: {
    fontSize: 12,
    color: ERROR_TEXT,
    marginTop: 4,
    marginLeft: 2,
  },
});