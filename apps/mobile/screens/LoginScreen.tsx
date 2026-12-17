import React from "react";
import { useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { api } from "../lib/api";
import { tokens } from "../../../packages/shared/src/index";

export default function LoginScreen() {
  const navigation = useNavigation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onLogin = async () => {
    setLoading(true);
    try {
      const data = await api.login({ username, password });
      await api.setToken(data.access_token);
      (navigation as any).navigate("Tickets");
    } catch (err: any) {
      Alert.alert("Login gagal", err.message || "Kredensial tidak valid");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Masuk</Text>
        <Text style={styles.label}>Username</Text>
        <TextInput style={styles.input} value={username} onChangeText={setUsername} autoCapitalize="none" />
        <Text style={styles.label}>Password</Text>
        <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />
        <TouchableOpacity style={styles.button} onPress={onLogin} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? "Memproses..." : "Masuk"}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.link} onPress={() => (navigation as any).navigate("Register")}>
          <Text style={styles.linkText}>Belum punya akun? Daftar</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: tokens.colors.background },
  scroll: { padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", color: tokens.colors.text, marginBottom: 24 },
  label: { fontSize: 14, color: tokens.colors.text, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: tokens.colors.border, borderRadius: 8, padding: 12, fontSize: 15, color: tokens.colors.text, backgroundColor: "#fff", marginBottom: 16 },
  button: { backgroundColor: tokens.colors.primary, borderRadius: 8, padding: 14, alignItems: "center", marginBottom: 16 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 15 },
  link: { alignItems: "center", marginTop: 8 },
  linkText: { color: tokens.colors.primary, fontSize: 14 },
});
