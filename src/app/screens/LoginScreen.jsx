import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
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

export default function LoginScreen() {
  const navigation = useNavigation();
  const { validateCredentials, establishSession, checkLogoutMessage, clearLogoutMessage } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState("success");
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [pendingUser, setPendingUser] = useState(null);

  // Check for logout success message on mount
  useEffect(() => {
    async function checkLogout() {
      const hasLogoutMessage = await checkLogoutMessage();
      if (hasLogoutMessage) {
        await clearLogoutMessage();
        showModal(
          "success",
          "Sessão encerrada",
          "Você saiu da sua conta com sucesso.",
        );
      }
    }
    checkLogout();
  }, []);

  function showModal(type, title, message) {
    setModalType(type);
    setModalTitle(title);
    setModalMessage(message);
    setModalVisible(true);
  }

  function validateFields() {
    const errors = {};
    let hasError = false;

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

    setFieldErrors(errors);
    return !hasError;
  }

  async function handleLogin() {
    const isValid = validateFields();
    if (!isValid) {
      let msgs = [];
      if (!email.trim()) msgs.push("• E-mail é obrigatório");
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
        msgs.push("• Formato de e-mail inválido");
      if (!senha) msgs.push("• Senha é obrigatória");
      else if (senha.length < 4)
        msgs.push("• A senha deve ter pelo menos 4 caracteres");

      showModal(
        "error",
        "Campos inválidos",
        `Por favor, corrija os seguintes campos:\n${msgs.join("\n")}`,
      );
      return;
    }

    setLoading(true);
    const result = await validateCredentials(email.trim(), senha);
    setLoading(false);

    if (result.success) {
      setPendingUser(result.user);
      showModal(
        "success",
        "Login realizado com sucesso!",
        "Autenticação concluída. Clique em 'Continuar' para acessar o agendamento de consultas.",
      );
    } else {
      if (result.error === "E-mail ou senha inválidos.") {
        setFieldErrors({
          email: "E-mail ou senha incorretos",
          senha: "E-mail ou senha incorretos",
        });
      }
      showModal("error", "Erro no login", result.error);
    }
  }

  function handleModalClose() {
    setModalVisible(false);
  }

  function handleSuccessAction() {
    setModalVisible(false);
    if (pendingUser) {
      establishSession(pendingUser);
      setPendingUser(null);
      // Navigation switching to AppRoutes happens automatically via StackRoutes
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Image
          source={require("../assets/images/logo.png")}
          style={styles.logo}
        />
        <Text style={styles.title}>Faça login em sua conta</Text>
        <View style={styles.form}>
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
            label="Senha"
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
          {loading ? (
            <ActivityIndicator size="large" color="#00213D" />
          ) : (
            <ButtonForm textButton="Entrar" onPress={handleLogin} />
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>Ainda não tem conta?</Text>
            <AnimatedPressable
              onPress={() => navigation.navigate("register")}
              scaleTo={0.97}
              opacityTo={0.7}
            >
              <Text style={styles.footerLink}> Faça seu cadastro!</Text>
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
        buttonText={modalType === "success" ? "Continuar" : "Fechar"}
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
  logo: {
    height: 34,
    width: 150,
    alignSelf: "center",
    marginBottom: 62,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    color: "#6B6E71",
    marginBottom: 26,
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