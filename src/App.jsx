import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./app/context/authContext";
import Routes from "./app/routes";

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Routes />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
