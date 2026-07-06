import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../context/authContext";
import AgendamentoScreen from "../screens/AgendamentoScreen";
import HomeScreen from "../screens/HomeScreen";
import ListaUsuariosScreen from "../screens/ListaUsuariosScreen";
import LoginScreen from "../screens/LoginScreen";
import MinhasConsultasScreen from "../screens/MinhasConsultasScreen";
import RegisterScreen from "../screens/RegisterScreen";

const Stack = createNativeStackNavigator();

const screenAnimations = {
  animation: "slide_from_right",
};

function AuthRoutes() {
  return (
    <Stack.Navigator
      initialRouteName="login"
      screenOptions={{ headerShown: false, ...screenAnimations }}
    >
      <Stack.Screen name="login" component={LoginScreen} />
      <Stack.Screen name="register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function AppRoutes() {
  return (
    <Stack.Navigator
      initialRouteName="home"
      screenOptions={{ headerShown: false, ...screenAnimations }}
    >
      <Stack.Screen name="home" component={HomeScreen} />
      <Stack.Screen name="agendamento" component={AgendamentoScreen} />
      <Stack.Screen name="minhasconsultas" component={MinhasConsultasScreen} />
      <Stack.Screen name="listausuarios" component={ListaUsuariosScreen} />
    </Stack.Navigator>
  );
}

export default function StackRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#FFFFFF",
        }}
      >
        <ActivityIndicator size="large" color="#00213D" />
      </View>
    );
  }

  return user ? <AppRoutes /> : <AuthRoutes />;
}
