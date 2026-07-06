import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AnimatedPressable from "../components/AnimatedPressable";
import { useAuth } from "../context/authContext";

const STATUS_CORES = {
  Agendado: { bg: "#FFF3CD", text: "#856404" },
  Confirmado: { bg: "#D4EDDA", text: "#155724" },
  Cancelado: { bg: "#F8D7DA", text: "#721C24" },
};

export default function MinhasConsultasScreen() {
  const navigation = useNavigation();
  const { listarConsultasUsuario, atualizarStatusConsulta } = useAuth();
  const [consultas, setConsultas] = useState([]);

  useFocusEffect(
    useCallback(() => {
      async function loadConsultas() {
        const data = await listarConsultasUsuario();
        // Ordenar por data (mais recentes primeiro)
        data.sort((a, b) => {
          if (a.dataObj && b.dataObj) {
            return new Date(b.dataObj) - new Date(a.dataObj);
          }
          return 0;
        });
        setConsultas(data);
      }
      loadConsultas();
    }, [listarConsultasUsuario]),
  );

  function handleStatusChange(item, novoStatus) {
    Alert.alert(
      "Alterar status",
      `Deseja alterar o status para "${novoStatus}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {
            const result = await atualizarStatusConsulta(item.id, novoStatus);
            if (result.success) {
              setConsultas((prev) =>
                prev.map((c) =>
                  c.id === item.id ? { ...c, status: novoStatus } : c,
                ),
              );
            }
          },
        },
      ],
    );
  }

  function renderItem({ item }) {
    const statusStyle = STATUS_CORES[item.status] || STATUS_CORES.Agendado;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.especialidadeNome}>
              {item.especialidade || item.medico}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.statusText, { color: statusStyle.text }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Data:</Text>
            <Text style={styles.infoValue}>{item.data}</Text>
          </View>

          {item.horario && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Horário:</Text>
              <Text style={styles.infoValue}>{item.horario}</Text>
            </View>
          )}

          {item.exames && item.exames.length > 0 && (
            <View style={styles.examesSection}>
              <Text style={styles.examesTitle}>Exames marcados:</Text>
              {item.exames.map((exame) => (
                <View key={exame.id} style={styles.exameItem}>
                  <Text style={styles.exameBullet}>•</Text>
                  <Text style={styles.exameNome}>{exame.nome}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.cardFooter}>
          {item.status === "Agendado" && (
            <View style={styles.actionRow}>
              <AnimatedPressable
                style={[styles.actionButton, styles.confirmButton]}
                onPress={() => handleStatusChange(item, "Confirmado")}
                scaleTo={0.95}
                opacityTo={0.8}
              >
                <Text style={styles.actionButtonText}>Confirmar</Text>
              </AnimatedPressable>
              <AnimatedPressable
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => handleStatusChange(item, "Cancelado")}
                scaleTo={0.95}
                opacityTo={0.8}
              >
                <Text style={[styles.actionButtonText, styles.cancelButtonText]}>
                  Cancelar
                </Text>
              </AnimatedPressable>
            </View>
          )}
          {item.status === "Confirmado" && (
            <AnimatedPressable
              style={[styles.actionButton, styles.cancelButton, { alignSelf: "flex-end" }]}
              onPress={() => handleStatusChange(item, "Cancelado")}
              scaleTo={0.95}
              opacityTo={0.8}
            >
              <Text style={[styles.actionButtonText, styles.cancelButtonText]}>
                Cancelar consulta
              </Text>
            </AnimatedPressable>
          )}
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <AnimatedPressable
          onPress={() => navigation.goBack()}
          scaleTo={0.95}
          opacityTo={0.7}
        >
          <Text style={styles.backButton}>‹ Voltar</Text>
        </AnimatedPressable>
        <Text style={styles.headerTitle}>Consultas e Exames</Text>
        <View style={{ width: 50 }} />
      </View>

      {consultas.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyText}>Nenhuma consulta agendada</Text>
          <Text style={styles.emptySubtext}>
            Vá em "Agendar Consulta" para marcar sua primeira consulta.
          </Text>
        </View>
      ) : (
        <FlatList
          data={consultas}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
        />
      )}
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
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#00213D",
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 8,
  },
  backButton: {
    color: "#A0C4E8",
    fontSize: 16,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  listContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F0F6FF",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E8E8E8",
  },
  cardHeaderLeft: {
    flex: 1,
    marginRight: 8,
  },
  especialidadeNome: {
    fontSize: 16,
    fontWeight: "700",
    color: "#00213D",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  cardBody: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#888",
    width: 70,
  },
  infoValue: {
    fontSize: 14,
    color: "#333",
    flex: 1,
  },
  examesSection: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  examesTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#00213D",
    marginBottom: 6,
  },
  exameItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 3,
  },
  exameBullet: {
    fontSize: 14,
    color: "#00213D",
    marginRight: 6,
  },
  exameNome: {
    fontSize: 13,
    color: "#555",
  },
  cardFooter: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButton: {
    backgroundColor: "#00213D",
    flex: 1,
  },
  cancelButton: {
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#DDD",
    flex: 1,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  cancelButtonText: {
    color: "#888",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    lineHeight: 20,
  },
});