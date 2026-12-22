import { AnimatedBox } from "@/components/Animated/AnimatedBox";
import { Button } from "@/components/Button/Button";
import { TextGroup } from "@/components/Text/Text";
import { Check, X } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { Modal, View } from "react-native";
import { GlassSurface } from "../Glass/GlassSurface";

type FeedbackModalProps = {
  visible: boolean;
  status: "success" | "error";
  title: string;
  message: string;
  onClose: () => void;
  actionLabel?: string;
  onPress?: () => void;
  isGlass?: boolean;
  showCloseButton?: boolean;
};

export function FeedbackModal({
  visible,
  status,
  title,
  message,
  onClose,
  actionLabel,
  onPress,
  isGlass = false,
  showCloseButton = true,
}: FeedbackModalProps) {
  const isSuccess = status === "success";
  const { colorScheme } = useColorScheme();

  return (
    <Modal
      animationType="fade"
      transparent={isGlass}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className={isGlass ? "flex-1 bg-black/30" : "flex-1"}>
        <GlassSurface
          isGlass={isGlass}
          glassEffectStyle="regular"
          tintColor={colorScheme === "dark" ? "#17171c" : "#f8faff"}
          className={`flex-1 px-6 pb-8 pt-14 ${
            isGlass ? "" : "bg-white dark:bg-white"
          }`}
        >
        <View className="h-12 flex-row items-center justify-end">
          {showCloseButton ? (
            <Button
              onPress={onClose}
              className="h-11 w-11 min-h-0 items-center bg-gray-100 justify-center p-0 my-0 shadow-none dark:bg-neutral-900"
            >
              <X size={22} color="#000" />
            </Button>
          ) : null}
        </View>

        <View className="flex-1 items-center justify-center">
          {visible ? (
            <AnimatedBox
              animation="scale"
              duration={650}
              delay={100}
              className="mb-9"
            >
              <View
                className={`h-36 w-36 items-center justify-center rounded-full border-[10px] ${
                  isSuccess
                    ? "border-primary/10 bg-primary/5"
                    : "border-red-50 bg-red-100"
                }`}
              >
                <View
                  className={`h-24 w-24 items-center justify-center rounded-full ${
                    isSuccess ? "bg-primary/10" : "bg-red-600"
                  }`}
                >
                  {isSuccess ? (
                    <Check size={56} color="#E4412A" strokeWidth={3} />
                  ) : (
                    <X size={52} color="#ffffff" strokeWidth={3} />
                  )}
                </View>
              </View>
            </AnimatedBox>
          ) : null}

          {visible ? (
            <AnimatedBox
              animation="slide-up"
              duration={500}
              delay={180}
              className="w-full items-center"
            >
              <TextGroup.Small
                className={`mb-3 font-inter-bold uppercase tracking-[3px] ${
                  isSuccess ? "text-primary" : "text-red-700"
                }`}
              >
                {isSuccess ? "Operação concluída" : "Não foi possível concluir"}
              </TextGroup.Small>
              <TextGroup.Header className="mb-3 text-center text-3xl">
                {title}
              </TextGroup.Header>
              <TextGroup.Span className="max-w-[340px] text-center text-base leading-6 text-gray-500 dark:text-gray-400">
                {message}
              </TextGroup.Span>
            </AnimatedBox>
          ) : null}
        </View>

        {visible ? (
          <AnimatedBox animation="fade" delay={300} className="w-full">
            <Button
              onPress={onPress ?? onClose}
              className="h-14 rounded-2xl shadow-none"
            >
              <TextGroup.P className="text-white">
                {actionLabel ??
                  (isSuccess ? "Continuar" : "Voltar ao formulário")}
              </TextGroup.P>
            </Button>
            {!isSuccess ? (
              <TextGroup.Small className="mt-4 text-center text-gray-400 dark:text-gray-500">
                Os dados permanecem no formulário.
              </TextGroup.Small>
            ) : null}
          </AnimatedBox>
        ) : null}
        </GlassSurface>
      </View>
    </Modal>
  );
}
