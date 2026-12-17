import React from "react";
import { useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { api } from "../lib/api";
import { tokens } from "../../../packages/shared/src/index";

export default function RegisterScreen() {
  const navigation = useNavigation();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onRegister = async () => {
    setLoading(true);
    try {
      await api.register({ username, email, password });
      Alert.alert("Berhasil", "Akun terdaftar. Silakan masuk.");
      navigation.goBack();
    } catch (err: any) {
      Alert.alert("Daftar gagal", err.message || "Gagal mendaftar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Daftar</Text>
        <Text style={styles.label}>Username</Text>
        <TextInput style={styles.input} value={username} onChangeText={setUsername} autoCapitalize="none" />
        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Text style={styles.label}>Password</Text>
        <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />
        <TouchableOpacity style={styles.button} onPress={onRegister} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? "Memproses..." : "Daftar"}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.link} onPress={() => navigation.goBack()}>
          <Text style={styles.linkText}>Sudah punya akun? Masuk</Text>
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
