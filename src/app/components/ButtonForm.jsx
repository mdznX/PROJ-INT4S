import { StyleSheet, Text } from "react-native";
import AnimatedPressable from "./AnimatedPressable";

const BG_BUTTON = "#00213D";
const TEXT_PRIMARY = "#FFFFFF";

export default function ButtonForm({ textButton, onPress }) {
  return (
    <AnimatedPressable
      onPress={onPress}
      style={styles.button}
      scaleTo={0.96}
      opacityTo={0.85}
    >
      <Text style={styles.title}>
        {textButton ? textButton : "Não informado"}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: BG_BUTTON,
    borderRadius: 8,
    marginHorizontal: 20,
    marginVertical: 10,
  },
  title: {
    color: TEXT_PRIMARY,
    marginVertical: 2,
    textAlign: "center",
    paddingVertical: 7,
  },
});
