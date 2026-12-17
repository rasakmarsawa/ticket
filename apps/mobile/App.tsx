import React from "react";
import { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { api } from "./lib/api";
import { tokens } from "../../packages/shared/src/index";
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import TicketsScreen from "./screens/TicketsScreen";
import CreateTicketScreen from "./screens/CreateTicketScreen";
import TicketDetailScreen from "./screens/TicketDetailScreen";

const Stack = createStackNavigator();

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api.getToken().then((t) => { setToken(t); setReady(true); });
  }, []);

  if (!ready) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: tokens.colors.primary },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "600" },
        }}
      >
        {token ? (
          <>
            <Stack.Screen name="Tickets" component={TicketsScreen} options={{ title: "Tiket Saya" }} />
            <Stack.Screen name="CreateTicket" component={CreateTicketScreen} options={{ title: "Buat Tiket" }} />
            <Stack.Screen name="TicketDetail" component={TicketDetailScreen} options={{ title: "Detail Tiket" }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ title: "Masuk" }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ title: "Daftar" }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
