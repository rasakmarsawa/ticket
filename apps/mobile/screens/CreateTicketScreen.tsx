import React from "react";
import { useState } from "react";
import { Alert, Button, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import * as DocumentPicker from "expo-document-picker";
import { api } from "../lib/api";
import { tokens } from "../../../packages/shared/src/index";

export default function CreateTicketScreen() {
  const navigation = useNavigation();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fileUri, setFileUri] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/jpg", "image/jpeg", "image/png", "application/pdf"],
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      setFileUri(result.assets[0].uri);
      setFileName(result.assets[0].name);
    } catch (err) {
      Alert.alert("Gagal memilih file", String(err));
    }
  };

  const onSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert("Validasi", "Judul dan deskripsi wajib diisi");
      return;
    }
    setLoading(true);
    try {
      let attachment_file_id: number | undefined;
      if (fileUri) {
        const uploaded = await api.upload(fileUri);
        attachment_file_id = uploaded.file_id;
      }
      await api.createTicket({ title: title.trim(), description: description.trim(), attachment_file_id });
      Alert.alert("Berhasil", "Tiket dibuat");
      (navigation as any).navigate("Tickets");
    } catch (err: any) {
      Alert.alert("Gagal membuat tiket", err.message || "");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Buat Tiket</Text>
        <Text style={styles.label}>Judul</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Contoh: Laptop tidak bisa nyala" />
        <Text style={styles.label}>Deskripsi</Text>
        <TextInput style={styles.inputMultiline} value={description} onChangeText={setDescription} placeholder="Jelaskan keluhan Anda..." />
        <TouchableOpacity style={styles.filePick} onPress={pickFile}>
          <Text style={styles.filePickText}>{fileName ? `File: ${fileName}` : "Pilih lampiran (JPG/PNG/PDF)"}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? "Mengirim..." : "Buat Tiket"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: tokens.colors.background },
  scroll: { padding: 16 },
  title: { fontSize: 22, fontWeight: "bold", color: tokens.colors.text, marginBottom: 20 },
  label: { fontSize: 14, color: tokens.colors.text, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: tokens.colors.border, borderRadius: 8, padding: 12, fontSize: 15, color: tokens.colors.text, backgroundColor: "#fff", marginBottom: 14 },
  inputMultiline: { borderWidth: 1, borderColor: tokens.colors.border, borderRadius: 8, padding: 12, fontSize: 15, color: tokens.colors.text, backgroundColor: "#fff", height: 120, marginBottom: 14 },
  filePick: { borderWidth: 1, borderColor: tokens.colors.border, borderRadius: 8, padding: 12, alignItems: "center", marginBottom: 18, backgroundColor: "#fff" },
  filePickText: { fontSize: 14, color: tokens.colors.text },
  button: { backgroundColor: tokens.colors.primary, borderRadius: 8, padding: 14, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 15 },
});
