import { Section } from "@/components";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Profil() {
  const apparenceSection = [
    {
      name: "",
    },
  ];

  return (
    <SafeAreaView
      style={{
        flex: 1,
        gap: 3,
      }}
    >
      <Section
        index={0}
        totalLength={4}
        label="Bonjour"
        subtitle="Hello"
      ></Section>
      <Section index={1} totalLength={4} label="Bonjour"></Section>
      <Section index={2} totalLength={4} label="Bonjour"></Section>
      <Section index={3} totalLength={4} label="Bonjour"></Section>
    </SafeAreaView>
  );
}
