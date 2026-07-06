import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AnimatedPressable from "../components/AnimatedPressable";
import FeedbackModal from "../components/FeedbackModal";
import { useAuth } from "../context/authContext";

export default function HomeScreen() {
  const navigation = useNavigation();
  const { user, logout } = useAuth();
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);

  function handleLogoutPress() {
    setConfirmModalVisible(true);
  }

  function handleCancelLogout() {
    setConfirmModalVisible(false);
  }

  async function handleConfirmLogout() {
    setConfirmModalVisible(false);
    // logout() clears the session and sets user to null,
    // which causes StackRoutes to switch from AppRoutes
    // to AuthRoutes (LoginScreen), preventing any back navigation.
    // A flag is set in AsyncStorage so LoginScreen can
    // display a success message.
    await logout();
  }

  const menuItems = [
    {
      title: "Agendar Consulta",
      subtitle: "Marque uma nova consulta",
      screen: "agendamento",
      icon: "📅",
    },
    {
      title: "Minhas Consultas",
      subtitle: "Veja suas consultas agendadas",
      screen: "minhasconsultas",
      icon: "📋",
    },
    {
      title: "Lista de Usuários",
      subtitle: "Veja todos os usuários cadastrados",
      screen: "listausuarios",
      icon: "👥",
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Olá,</Text>
          <Text style={styles.userName}>{user?.nome || "Usuário"}</Text>
        </View>
        <AnimatedPressable
          style={styles.logoutButton}
          onPress={handleLogoutPress}
          scaleTo={0.93}
          opacityTo={0.7}
        >
          <Text style={styles.logoutText}>Sair</Text>
        </AnimatedPressable>
      </View>

      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <AnimatedPressable
            key={index}
            style={styles.menuCard}
            onPress={() => navigation.navigate(item.screen)}
            scaleTo={0.97}
            opacityTo={0.9}
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <View style={styles.menuTextContainer}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </AnimatedPressable>
        ))}
      </View>

      {/* Confirmation Modal */}
      <FeedbackModal
        visible={confirmModalVisible}
        onClose={handleCancelLogout}
        type="error"
        title="Sair da conta"
        message="Deseja realmente sair da sua conta?"
        buttonText="Sim, sair"
        onButtonPress={handleConfirmLogout}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#00213D",
    paddingHorizontal: 20,
    paddingVertical: 24,
    paddingTop: 12,
  },
  greeting: {
    fontSize: 14,
    color: "#A0C4E8",
  },
  userName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    marginTop: 2,
  },
  logoutButton: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
  menuContainer: {
    padding: 20,
    gap: 12,
  },
  menuCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  menuIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333333",
  },
  menuSubtitle: {
    fontSize: 13,
    color: "#888888",
    marginTop: 2,
  },
  arrow: {
    fontSize: 24,
    color: "#CCCCCC",
    marginLeft: 8,
  },
});