import { Text } from "react-native";
import { twMerge } from 'tailwind-merge';



const Header = ({
  className,
  children,
}: {
  children?: React.ReactNode;
  className?: null | string;
}) => {
  return <Text className={twMerge("text-4xl font-inter-24pt-bold text-black select-none", className)}>{children}</Text>;
};

const Title = ({
  className,
  children,
}: {
  children?: React.ReactNode;
  className?: null | string;
}) => {
  return <Text className={twMerge("text-2xl font-inter-bold text-black select-none", className)}>{children}</Text>;
};

const Small = ({
  className,
  children,
}: {
  children?: React.ReactNode;
  className?: null | string;
}) => {
  return <Text className={twMerge(" text-xs font-inter text-black select-none", className)}>{children}</Text>;
};

const Span = ({
  className,
  children,
}: {
  children?: React.ReactNode;
  className?: null | string;
}) => {
  return <Text className={twMerge("text-base font-inter text-black select-none", className)}>{children}</Text>;
};

const P = ({
  className,
  children,
}: {
  children?: React.ReactNode;
  className?: null | string;
}) => {
  return <Text className={twMerge("text-lg font-inter text-black select-none", className)}>{children}</Text>;
};

export const TextGroup = {
    Header,
    Small,
    P,
    Span,
    Title
}