import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY_USERS = "@voll_users";
const STORAGE_KEY_CONSULTAS = "@voll_consultas";
const STORAGE_KEY_SESSION = "@voll_session";
const STORAGE_KEY_LOGOUT_MSG = "@voll_logout_message";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSession();
  }, []);

  async function loadSession() {
    try {
      const savedUser = await AsyncStorage.getItem(STORAGE_KEY_SESSION);
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (e) {
      console.warn("Erro ao carregar sessão:", e);
    } finally {
      setLoading(false);
    }
  }

  async function getUsers() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY_USERS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  async function registerUser(nome, email, senha) {
    const users = await getUsers();
    const exists = users.find((u) => u.email === email);
    if (exists) {
      return { success: false, error: "E-mail já cadastrado." };
    }
    const newUser = { id: Date.now().toString(), nome, email, senha };
    users.push(newUser);
    await AsyncStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
    return { success: true };
  }

  async function validateCredentials(email, senha) {
    const users = await getUsers();
    const found = users.find((u) => u.email === email && u.senha === senha);
    if (!found) {
      return { success: false, error: "E-mail ou senha inválidos." };
    }
    return {
      success: true,
      user: { id: found.id, nome: found.nome, email: found.email },
    };
  }

  async function establishSession(sessionData) {
    await AsyncStorage.setItem(
      STORAGE_KEY_SESSION,
      JSON.stringify(sessionData),
    );
    setUser(sessionData);
  }

  async function loginUser(email, senha) {
    const result = await validateCredentials(email, senha);
    if (result.success) {
      await establishSession(result.user);
    }
    return result;
  }

  async function logout() {
    await AsyncStorage.removeItem(STORAGE_KEY_SESSION);
    await AsyncStorage.setItem(STORAGE_KEY_LOGOUT_MSG, "true");
    setUser(null);
  }

  async function checkLogoutMessage() {
    try {
      const value = await AsyncStorage.getItem(STORAGE_KEY_LOGOUT_MSG);
      return value === "true";
    } catch {
      return false;
    }
  }

  async function clearLogoutMessage() {
    await AsyncStorage.removeItem(STORAGE_KEY_LOGOUT_MSG);
  }

  async function getConsultas() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY_CONSULTAS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  async function agendarConsulta(consulta) {
    const consultas = await getConsultas();
    const nova = {
      id: Date.now().toString(),
      ...consulta,
      userId: user?.id,
      nomeUsuario: user?.nome,
      status: "Agendado",
      exames: consulta.exames || [],
    };
    consultas.push(nova);
    await AsyncStorage.setItem(
      STORAGE_KEY_CONSULTAS,
      JSON.stringify(consultas),
    );
    return { success: true };
  }

  async function atualizarStatusConsulta(consultaId, novoStatus) {
    const consultas = await getConsultas();
    const index = consultas.findIndex((c) => c.id === consultaId);
    if (index !== -1) {
      consultas[index].status = novoStatus;
      await AsyncStorage.setItem(
        STORAGE_KEY_CONSULTAS,
        JSON.stringify(consultas),
      );
      return { success: true };
    }
    return { success: false, error: "Consulta não encontrada." };
  }

  async function listarUsuarios() {
    const users = await getUsers();
    return users.map(({ senha, ...rest }) => rest);
  }

  async function listarConsultasUsuario() {
    const consultas = await getConsultas();
    return consultas.filter((c) => c.userId === user?.id);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        registerUser,
        loginUser,
        validateCredentials,
        establishSession,
        logout,
        checkLogoutMessage,
        clearLogoutMessage,
        agendarConsulta,
        atualizarStatusConsulta,
        listarUsuarios,
        listarConsultasUsuario,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return context;
}

export default AuthContext;