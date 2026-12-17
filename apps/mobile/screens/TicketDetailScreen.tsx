import React from "react";
import { useState, useEffect } from "react";
import { Alert, Button, KeyboardAvoidingView, Linking, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import { api } from "../lib/api";
import { tokens } from "../../../packages/shared/src/index";

type Ticket = {
  id: number;
  title: string;
  description: string;
  status: string;
  category: string | null;
  priority: string | null;
  draft_reply: string | null;
  attachment_file_id: number | null;
  attachment_filename: string | null;
  attachment_url: string | null;
  user_id: number;
  created_at: string;
  messages: any[];
};

export default function TicketDetailScreen() {
  const navigation = useNavigation() as any;
  const route = useRoute() as any;
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  useFocusEffect(() => {
    setLoading(true);
    api.getTicket(route.params.id)
      .then((data: any) => setTicket(data))
      .catch((err: any) => Alert.alert("Gagal memuat", err.message || ""))
      .finally(() => setLoading(false));
  });

  const send = async () => {
    if (!ticket || !content.trim()) return;
    try {
      await api.addMessage(String(ticket.id), content.trim());
      setContent("");
      api.getTicket(String(ticket.id)).then((data: any) => setTicket(data));
    } catch (err: any) {
      Alert.alert("Gagal mengirim", err.message || "");
    }
  };

  if (loading) return <View style={styles.center}><Text>Memuat...</Text></View>;
  if (!ticket) return <View style={styles.center}><Text>Tiket tidak ditemukan</Text></View>;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{ticket.title}</Text>
        <Text style={styles.meta}>Status: {ticket.status}</Text>
        {ticket.category && <Text style={styles.meta}>Kategori: {ticket.category}</Text>}
        {ticket.priority && <Text style={styles.meta}>Prioritas: {ticket.priority}</Text>}
        <Text style={styles.label}>Deskripsi</Text>
        <Text style={styles.desc}>{ticket.description}</Text>
        {ticket.draft_reply && (
          <View style={styles.aiPanel}>
            <Text style={styles.aiLabel}>Saran AI</Text>
            <Text style={styles.aiText}>{ticket.draft_reply}</Text>
          </View>
        )}
        {ticket.attachment_url && (
          <TouchableOpacity style={styles.attachment} onPress={() => Linking.openURL(ticket.attachment_url!)}>
            <Text style={styles.attachmentText}>Lampiran: {ticket.attachment_filename}</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.label}>Percakapan</Text>
        {ticket.messages.length === 0 ? (
          <Text style={styles.empty}>Belum ada pesan.</Text>
        ) : (
          ticket.messages.map((m: any) => (
            <View key={m.id} style={[styles.message, m.user_id === ticket.user_id ? styles.me : styles.other]}>
              <Text style={styles.messageText}>{m.content}</Text>
            </View>
          ))
        )}
      </ScrollView>
      <View style={styles.inputRow}>
        <TextInput style={styles.input} value={content} onChangeText={setContent} placeholder="Balas..." />
        <TouchableOpacity style={styles.sendButton} onPress={send} disabled={!content.trim()}>
          <Text style={styles.sendText}>Kirim</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: tokens.colors.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  scroll: { padding: 16, paddingBottom: 90 },
  title: { fontSize: 20, fontWeight: "bold", color: tokens.colors.text, marginBottom: 8 },
  meta: { fontSize: 13, color: tokens.colors.secondary, marginBottom: 4 },
  label: { fontSize: 14, color: tokens.colors.text, marginTop: 14, marginBottom: 6 },
  desc: { fontSize: 15, color: tokens.colors.text, marginBottom: 12 },
  aiPanel: { backgroundColor: tokens.colors.surface, borderWidth: 1, borderColor: tokens.colors.border, borderRadius: 8, padding: 12, marginBottom: 14 },
  aiLabel: { fontSize: 12, fontWeight: "bold", color: tokens.colors.primary, marginBottom: 6 },
  aiText: { fontSize: 14, color: tokens.colors.text },
  attachment: { flexDirection: "row", alignItems: "center", padding: 10, backgroundColor: "#fff", borderWidth: 1, borderColor: tokens.colors.border, borderRadius: 8, marginBottom: 14 },
  attachmentText: { fontSize: 14, color: tokens.colors.primary, marginLeft: 8 },
  empty: { color: tokens.colors.secondary, fontSize: 14, textAlign: "center", marginVertical: 10 },
  message: { padding: 10, borderRadius: 8, marginVertical: 4, maxWidth: "85%", alignSelf: "flex-start" },
  me: { backgroundColor: tokens.colors.primary, alignSelf: "flex-end" },
  other: { backgroundColor: "#fff", borderWidth: 1, borderColor: tokens.colors.border },
  messageText: { color: "#fff" },
  inputRow: { flexDirection: "row", padding: 12, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: tokens.colors.border },
  input: { flex: 1, borderWidth: 1, borderColor: tokens.colors.border, borderRadius: 8, padding: 10, fontSize: 14, color: tokens.colors.text, marginRight: 8, backgroundColor: tokens.colors.background },
  sendButton: { backgroundColor: tokens.colors.primary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 },
  sendText: { color: "#fff", fontWeight: "600" },
});
