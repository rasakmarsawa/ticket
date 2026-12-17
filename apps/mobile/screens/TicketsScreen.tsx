import React from "react";
import { useState, useEffect } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View, Alert, SafeAreaView } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { api } from "../lib/api";
import { tokens } from "../../../packages/shared/src/index";

type Ticket = { id: number; title: string; status: string; category: string | null; user_id: number };

export default function TicketsScreen() {
  const navigation = useNavigation();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(() => {
    setLoading(true);
    api.getTickets()
      .then((data: any) => setTickets(Array.isArray(data) ? data : []))
      .catch((err) => Alert.alert("Gagal memuat", err.message || ""))
      .finally(() => setLoading(false));
  });

  const badgeColor = (s: string) => {
    switch (s) {
      case "open": return "#3b82f6";
      case "in_progress": return "#f59e0b";
      case "resolved": return "#10b981";
      case "closed": return "#6b7280";
      default: return "#94a3b8";
    }
  };

  if (loading) return <SafeAreaView style={styles.center}><ActivityIndicator size="large" color={tokens.colors.primary} /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tiket Saya</Text>
        <TouchableOpacity style={styles.fab} onPress={() => (navigation as any).navigate("CreateTicket")}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </View>
      {tickets.length === 0 ? (
        <View style={styles.empty}><Text style={styles.emptyText}>Belum ada tiket.</Text></View>
      ) : (
        <FlatList
          data={tickets}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
              <TouchableOpacity style={styles.row} onPress={() => (navigation as any).navigate("TicketDetail", { id: String(item.id) })}>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{item.title}</Text>
                <Text style={styles.rowMeta}>{item.category ?? "-"} &bull; user {item.user_id}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: badgeColor(item.status) }]}>
                <Text style={styles.badgeText}>{item.status}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: tokens.colors.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: tokens.colors.border },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: tokens.colors.text },
  fab: { backgroundColor: tokens.colors.primary, borderRadius: 24, width: 48, height: 48, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 4 },
  fabText: { color: "#fff", fontWeight: "bold", fontSize: 22 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  emptyText: { color: tokens.colors.secondary, fontSize: 15 },
  row: { flexDirection: "row", padding: 14, borderBottomWidth: 1, borderBottomColor: tokens.colors.border, backgroundColor: "#fff" },
  rowBody: { flex: 1 },
  rowTitle: { fontWeight: "600", fontSize: 15, color: tokens.colors.text },
  rowMeta: { fontSize: 12, color: tokens.colors.secondary, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginLeft: 8 },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "bold" },
});
