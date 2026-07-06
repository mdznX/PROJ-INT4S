import { useNavigation } from "@react-navigation/native";
import { useState, useMemo } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AnimatedPressable from "../components/AnimatedPressable";
import ButtonForm from "../components/ButtonForm";
import { useAuth } from "../context/authContext";

const ESPECIALIDADES = [
  { id: "1", nome: "Ortopedista" },
  { id: "2", nome: "Cardiologista" },
  { id: "3", nome: "Otorrinolaringologista" },
  { id: "4", nome: "Pediatra" },
  { id: "5", nome: "Radiologista" },
];

const EXAMES_DISPONIVEIS = [
  { id: "e1", nome: "Raio-X" },
  { id: "e2", nome: "Ressonância Magnética" },
  { id: "e3", nome: "Ultrassom" },
  { id: "e4", nome: "Eletrocardiograma" },
  { id: "e5", nome: "Hemograma Completo" },
  { id: "e6", nome: "Tomografia" },
];

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

// Datas disponíveis para agendamento (próximos 30 dias, exceto domingos)
function gerarDatasDisponiveis() {
  const datas = [];
  const hoje = new Date();
  for (let i = 1; i <= 30; i++) {
    const data = new Date(hoje);
    data.setDate(hoje.getDate() + i);
    // Domingo = 0, Sábado = 6 - excluir domingos
    if (data.getDay() !== 0) {
      datas.push(data);
    }
  }
  return datas;
}

function formatarData(data) {
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const ano = data.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

export default function AgendamentoScreen() {
  const navigation = useNavigation();
  const { agendarConsulta } = useAuth();
  const [especialidadeSelecionada, setEspecialidadeSelecionada] = useState(null);
  const [dataSelecionada, setDataSelecionada] = useState(null);
  const [examesSelecionados, setExamesSelecionados] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [showEspecialidades, setShowEspecialidades] = useState(false);
  const [showExames, setShowExames] = useState(false);
  const [mesAtual, setMesAtual] = useState(new Date().getMonth());
  const [anoAtual, setAnoAtual] = useState(new Date().getFullYear());

  const datasDisponiveis = useMemo(() => gerarDatasDisponiveis(), []);

  // Dias do mês para renderizar o calendário
  const diasCalendario = useMemo(() => {
    const primeiroDia = new Date(anoAtual, mesAtual, 1);
    const ultimoDia = new Date(anoAtual, mesAtual + 1, 0);
    const dias = [];

    // Preencher dias vazios antes do primeiro dia do mês
    for (let i = 0; i < primeiroDia.getDay(); i++) {
      dias.push(null);
    }

    // Preencher os dias do mês
    for (let i = 1; i <= ultimoDia.getDate(); i++) {
      const data = new Date(anoAtual, mesAtual, i);
      const isDisponivel = datasDisponiveis.some(
        (d) => d.toDateString() === data.toDateString(),
      );
      const isPassado = data < new Date(new Date().toDateString());
      dias.push({ dia: i, data, disponivel: isDisponivel && !isPassado });
    }

    return dias;
  }, [mesAtual, anoAtual, datasDisponiveis]);

  function mesAnterior() {
    if (mesAtual === 0) {
      setMesAtual(11);
      setAnoAtual(anoAtual - 1);
    } else {
      setMesAtual(mesAtual - 1);
    }
  }

  function mesSeguinte() {
    if (mesAtual === 11) {
      setMesAtual(0);
      setAnoAtual(anoAtual + 1);
    } else {
      setMesAtual(mesAtual + 1);
    }
  }

  function toggleExame(exame) {
    setExamesSelecionados((prev) => {
      const exists = prev.find((e) => e.id === exame.id);
      if (exists) {
        return prev.filter((e) => e.id !== exame.id);
      }
      return [...prev, exame];
    });
  }

  async function handleAgendar() {
    if (!especialidadeSelecionada) {
      Alert.alert("Erro", "Selecione uma especialidade.");
      return;
    }
    if (!dataSelecionada) {
      Alert.alert("Erro", "Selecione uma data disponível.");
      return;
    }

    await agendarConsulta({
      especialidade: especialidadeSelecionada.nome,
      especialidadeId: especialidadeSelecionada.id,
      data: formatarData(dataSelecionada),
      dataObj: dataSelecionada.toISOString(),
      exames: examesSelecionados,
    });

    setModalVisible(true);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <AnimatedPressable
            onPress={() => navigation.goBack()}
            scaleTo={0.95}
            opacityTo={0.7}
          >
            <Text style={styles.backButton}>‹ Voltar</Text>
          </AnimatedPressable>
          <Text style={styles.headerTitle}>Agendar Consulta</Text>
        </View>

        <View style={styles.form}>
          {/* Seletor de Especialidade */}
          <Text style={styles.label}>Especialidade</Text>
          <AnimatedPressable
            style={styles.selector}
            onPress={() => setShowEspecialidades(!showEspecialidades)}
            scaleTo={0.98}
            opacityTo={0.85}
          >
            <Text
              style={[
                styles.selectorText,
                !especialidadeSelecionada && styles.placeholderText,
              ]}
            >
              {especialidadeSelecionada
                ? especialidadeSelecionada.nome
                : "Selecione uma especialidade"}
            </Text>
            <Text style={styles.arrowDown}>
              {showEspecialidades ? "▲" : "▼"}
            </Text>
          </AnimatedPressable>

          {showEspecialidades && (
            <View style={styles.dropdown}>
              {ESPECIALIDADES.map((esp) => (
                <AnimatedPressable
                  key={esp.id}
                  style={[
                    styles.dropdownItem,
                    especialidadeSelecionada?.id === esp.id &&
                      styles.dropdownItemSelected,
                  ]}
                  onPress={() => {
                    setEspecialidadeSelecionada(esp);
                    setShowEspecialidades(false);
                  }}
                  scaleTo={0.97}
                  opacityTo={0.8}
                >
                  <Text
                    style={[
                      styles.dropdownItemText,
                      especialidadeSelecionada?.id === esp.id &&
                        styles.dropdownItemTextSelected,
                    ]}
                  >
                    {esp.nome}
                  </Text>
                </AnimatedPressable>
              ))}
            </View>
          )}

          {/* Calendário */}
          <Text style={styles.label}>Selecione a data</Text>
          <View style={styles.calendar}>
            <View style={styles.calendarHeader}>
              <TouchableOpacity onPress={mesAnterior}>
                <Text style={styles.calendarNav}>‹</Text>
              </TouchableOpacity>
              <Text style={styles.calendarTitle}>
                {MESES[mesAtual]} {anoAtual}
              </Text>
              <TouchableOpacity onPress={mesSeguinte}>
                <Text style={styles.calendarNav}>›</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.weekDaysRow}>
              {DIAS_SEMANA.map((dia) => (
                <Text key={dia} style={styles.weekDayText}>
                  {dia}
                </Text>
              ))}
            </View>

            <View style={styles.daysGrid}>
              {diasCalendario.map((item, index) => {
                if (item === null) {
                  return <View key={`empty-${index}`} style={styles.dayCell} />;
                }
                const isSelected =
                  dataSelecionada &&
                  dataSelecionada.toDateString() === item.data.toDateString();
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.dayCell,
                      item.disponivel && styles.dayCellAvailable,
                      isSelected && styles.dayCellSelected,
                    ]}
                    onPress={() => {
                      if (item.disponivel) {
                        setDataSelecionada(item.data);
                      }
                    }}
                    disabled={!item.disponivel}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        item.disponivel && styles.dayTextAvailable,
                        isSelected && styles.dayTextSelected,
                        !item.disponivel && styles.dayTextDisabled,
                      ]}
                    >
                      {item.dia}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {dataSelecionada && (
            <Text style={styles.dataSelecionadaText}>
              Data selecionada: {formatarData(dataSelecionada)}
            </Text>
          )}

          {/* Seletor de Exames */}
          <Text style={styles.label}>Exames (opcional)</Text>
          <AnimatedPressable
            style={styles.selector}
            onPress={() => setShowExames(!showExames)}
            scaleTo={0.98}
            opacityTo={0.85}
          >
            <Text
              style={[
                styles.selectorText,
                examesSelecionados.length === 0 && styles.placeholderText,
              ]}
            >
              {examesSelecionados.length > 0
                ? `${examesSelecionados.length} exame(s) selecionado(s)`
                : "Selecione os exames desejados"}
            </Text>
            <Text style={styles.arrowDown}>
              {showExames ? "▲" : "▼"}
            </Text>
          </AnimatedPressable>

          {showExames && (
            <View style={styles.dropdown}>
              {EXAMES_DISPONIVEIS.map((exame) => {
                const isSelected = examesSelecionados.some(
                  (e) => e.id === exame.id,
                );
                return (
                  <AnimatedPressable
                    key={exame.id}
                    style={[
                      styles.dropdownItem,
                      isSelected && styles.dropdownItemSelected,
                    ]}
                    onPress={() => toggleExame(exame)}
                    scaleTo={0.97}
                    opacityTo={0.8}
                  >
                    <View style={styles.checkboxRow}>
                      <View
                        style={[
                          styles.checkbox,
                          isSelected && styles.checkboxSelected,
                        ]}
                      >
                        {isSelected && (
                          <Text style={styles.checkMark}>✓</Text>
                        )}
                      </View>
                      <Text
                        style={[
                          styles.dropdownItemText,
                          isSelected && styles.dropdownItemTextSelected,
                        ]}
                      >
                        {exame.nome}
                      </Text>
                    </View>
                  </AnimatedPressable>
                );
              })}
            </View>
          )}

          <ButtonForm textButton="Agendar Consulta" onPress={handleAgendar} />
        </View>
      </ScrollView>

      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalIcon}>✅</Text>
            <Text style={styles.modalTitle}>Consulta marcada com sucesso!</Text>
            {especialidadeSelecionada && (
              <Text style={styles.modalDetail}>
                Especialidade: {especialidadeSelecionada.nome}
              </Text>
            )}
            {dataSelecionada && (
              <Text style={styles.modalDetail}>
                Data: {formatarData(dataSelecionada)}
              </Text>
            )}
            {examesSelecionados.length > 0 && (
              <Text style={styles.modalDetail}>
                Exames: {examesSelecionados.length} marcado(s)
              </Text>
            )}
            <AnimatedPressable
              style={styles.modalButton}
              onPress={() => {
                setModalVisible(false);
                navigation.navigate("minhasconsultas");
              }}
              scaleTo={0.95}
              opacityTo={0.8}
            >
              <Text style={styles.modalButtonText}>Ver minhas consultas</Text>
            </AnimatedPressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: "#00213D",
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 8,
  },
  backButton: {
    color: "#A0C4E8",
    fontSize: 16,
    marginBottom: 8,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#36454F",
    marginBottom: 6,
    marginTop: 8,
  },
  selector: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E8E8E8",
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  selectorText: {
    fontSize: 14,
    color: "#222",
  },
  placeholderText: {
    color: "#B5B5B5",
  },
  arrowDown: {
    fontSize: 12,
    color: "#888",
  },
  dropdown: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E8E8E8",
    marginBottom: 14,
    overflow: "hidden",
  },
  dropdownItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  dropdownItemSelected: {
    backgroundColor: "#E8F0FE",
  },
  dropdownItemText: {
    fontSize: 14,
    color: "#333",
  },
  dropdownItemTextSelected: {
    color: "#00213D",
    fontWeight: "700",
  },
  // Calendário
  calendar: {
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E8E8E8",
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  calendarNav: {
    fontSize: 24,
    color: "#00213D",
    fontWeight: "700",
    paddingHorizontal: 8,
  },
  calendarTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#00213D",
  },
  weekDaysRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 8,
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#888",
    width: 40,
    textAlign: "center",
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 2,
  },
  dayCellAvailable: {
    borderRadius: 8,
  },
  dayCellSelected: {
    backgroundColor: "#00213D",
    borderRadius: 8,
  },
  dayText: {
    fontSize: 14,
    color: "#333",
  },
  dayTextAvailable: {
    color: "#00213D",
    fontWeight: "600",
  },
  dayTextSelected: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  dayTextDisabled: {
    color: "#CCC",
  },
  dataSelecionadaText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#00213D",
    marginBottom: 14,
    textAlign: "center",
  },
  // Checkbox
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#CCC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  checkboxSelected: {
    backgroundColor: "#00213D",
    borderColor: "#00213D",
  },
  checkMark: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    marginHorizontal: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    textAlign: "center",
    marginBottom: 12,
  },
  modalDetail: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
    textAlign: "center",
  },
  modalButton: {
    backgroundColor: "#00213D",
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  modalButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});