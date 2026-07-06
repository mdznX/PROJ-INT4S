import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AnimatedPressable from "../components/AnimatedPressable";
import ButtonForm from "../components/ButtonForm";
import FeedbackModal from "../components/FeedbackModal";
import LabeledInput from "../components/LabeledInput";
import { useAuth } from "../context/authContext";

export default function RegisterScreen() {
  const navigation = useNavigation();
  const { registerUser } = useAuth();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState("success");
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  function showModal(type, title, message) {
    setModalType(type);
    setModalTitle(title);
    setModalMessage(message);
    setModalVisible(true);
  }

  function validateFields() {
    const errors = {};
    let hasError = false;

    if (!nome.trim()) {
      errors.nome = "Nome é obrigatório";
      hasError = true;
    } else if (nome.trim().length < 3) {
      errors.nome = "Nome deve ter pelo menos 3 caracteres";
      hasError = true;
    }

    if (!email.trim()) {
      errors.email = "E-mail é obrigatório";
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Formato de e-mail inválido";
      hasError = true;
    }

    if (!senha) {
      errors.senha = "Senha é obrigatória";
      hasError = true;
    } else if (senha.length < 4) {
      errors.senha = "A senha deve ter pelo menos 4 caracteres";
      hasError = true;
    }

    if (!confirmarSenha) {
      errors.confirmarSenha = "Confirmação de senha é obrigatória";
      hasError = true;
    } else if (senha !== confirmarSenha) {
      errors.confirmarSenha = "As senhas não conferem";
      hasError = true;
    }

    setFieldErrors(errors);
    return !hasError;
  }

  async function handleRegister() {
    const isValid = validateFields();
    if (!isValid) {
      const errorMessages = Object.values(fieldErrors).join("\n");
      // Re-check errors after state update for modal message
      const newErrors = { ...fieldErrors };
      let msgs = [];
      if (!nome.trim()) msgs.push("• Nome é obrigatório");
      else if (nome.trim().length < 3) msgs.push("• Nome deve ter pelo menos 3 caracteres");
      if (!email.trim()) msgs.push("• E-mail é obrigatório");
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) msgs.push("• Formato de e-mail inválido");
      if (!senha) msgs.push("• Senha é obrigatória");
      else if (senha.length < 4) msgs.push("• A senha deve ter pelo menos 4 caracteres");
      if (!confirmarSenha) msgs.push("• Confirmação de senha é obrigatória");
      else if (senha !== confirmarSenha) msgs.push("• As senhas não conferem");

      showModal(
        "error",
        "Campos inválidos",
        `Por favor, corrija os seguintes campos:\n${msgs.join("\n")}`,
      );
      return;
    }

    setLoading(true);
    const result = await registerUser(nome.trim(), email.trim(), senha);
    setLoading(false);

    if (result.success) {
      showModal(
        "success",
        "Cadastro realizado com sucesso!",
        "Sua conta foi criada com êxito. Agora você já pode fazer login e agendar suas consultas.",
      );
    } else {
      if (result.error === "E-mail já cadastrado.") {
        setFieldErrors((prev) => ({ ...prev, email: result.error }));
      }
      showModal("error", "Erro no cadastro", result.error);
    }
  }

  function handleModalClose() {
    setModalVisible(false);
  }

  function handleSuccessAction() {
    navigation.navigate("login");
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Criar nova conta</Text>
        <View style={styles.form}>
          <LabeledInput
            label="Nome"
            placeholder="Digite seu nome completo"
            value={nome}
            onChangeText={(text) => {
              setNome(text);
              if (fieldErrors.nome) {
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  delete next.nome;
                  return next;
                });
              }
            }}
            hasError={!!fieldErrors.nome}
            errorMessage={fieldErrors.nome}
          />

          <LabeledInput
            label="Email"
            placeholder="Insira seu endereço de email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (fieldErrors.email) {
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  delete next.email;
                  return next;
                });
              }
            }}
            hasError={!!fieldErrors.email}
            errorMessage={fieldErrors.email}
          />

          <LabeledInput
            label="Crie uma senha"
            placeholder="Insira sua senha"
            secureTextEntry={true}
            value={senha}
            onChangeText={(text) => {
              setSenha(text);
              if (fieldErrors.senha) {
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  delete next.senha;
                  return next;
                });
              }
            }}
            hasError={!!fieldErrors.senha}
            errorMessage={fieldErrors.senha}
          />

          <LabeledInput
            label="Repita a senha"
            placeholder="Insira sua senha novamente"
            secureTextEntry={true}
            value={confirmarSenha}
            onChangeText={(text) => {
              setConfirmarSenha(text);
              if (fieldErrors.confirmarSenha) {
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  delete next.confirmarSenha;
                  return next;
                });
              }
            }}
            hasError={!!fieldErrors.confirmarSenha}
            errorMessage={fieldErrors.confirmarSenha}
          />

          {loading ? (
            <ActivityIndicator size="large" color="#00213D" />
          ) : (
            <ButtonForm textButton="Cadastrar" onPress={handleRegister} />
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>Já tem uma conta?</Text>
            <AnimatedPressable
              onPress={() => navigation.navigate("login")}
              scaleTo={0.97}
              opacityTo={0.7}
            >
              <Text style={styles.footerLink}> Faça login!</Text>
            </AnimatedPressable>
          </View>
        </View>
      </ScrollView>

      <FeedbackModal
        visible={modalVisible}
        onClose={handleModalClose}
        type={modalType}
        title={modalTitle}
        message={modalMessage}
        buttonText={modalType === "success" ? "Ir para Login" : "Fechar"}
        onButtonPress={modalType === "success" ? handleSuccessAction : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingTop: 62,
  },
  scrollContent: {
    flexGrow: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    color: "#6B6E71",
    marginBottom: 30,
    marginTop: 20,
  },
  form: {
    width: "100%",
    marginTop: 16,
    paddingHorizontal: 20,
  },
  footer: {
    marginTop: 30,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: {
    fontSize: 13,
    color: "#3A3A3A",
  },
  footerLink: {
    color: "#0E73E8",
    fontSize: 13,
    fontWeight: "700",
  },
});