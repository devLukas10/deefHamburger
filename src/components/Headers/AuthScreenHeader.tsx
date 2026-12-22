import AppHeader from "@/components/Headers/AppHeader";
import { TextGroup } from "@/components/Text/Text";

type AuthScreenHeaderProps = {
  title: string;
  showBackButton?: boolean;
  isGlass?: boolean;
};

export default function AuthScreenHeader({
  title,
  showBackButton = true,
  isGlass = true,
}: AuthScreenHeaderProps) {
  return (
    <AppHeader
      showBackButton={showBackButton}
      isGlass={isGlass}
      centerTitle
      title={<TextGroup.P className="text-xl">{title}</TextGroup.P>}
    />
  );
}
