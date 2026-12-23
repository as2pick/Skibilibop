import { Section, Switch } from "@/components";
import ThemeSelector from "@/components/settings/ThemeSelector";
import { Heart } from "lucide-react-native";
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
      <Section index={1} totalLength={4} label="Bonjour">
        <Switch value={true} onValueChange={() => console.log("hello there")} />
      </Section>
      <Section index={2} totalLength={4} label="Bonjour">
        <ThemeSelector></ThemeSelector>
      </Section>
      <Section index={3} totalLength={4} label="Bonjour"></Section>
      <Heart size={60} fill={"red"} stroke={"transparent"} />
    </SafeAreaView>
  );
}
