import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { ReactNode } from "react";
import {
  Text as Label,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { twMerge } from "tailwind-merge";
import { TextGroup } from "../Text/Text";

type inputTypes = {
  placeholder?: string;
  label?: string;
  keyboardType?: TextInputProps["keyboardType"];
  onChange?: (value: any) => void;
  onChangeText?: (value: string) => void;
  errorText?: string;
  isError?: boolean;
  secureTextEntry?: boolean;
  className?: null | string;
  startElement?: ReactNode;
  endElement?: ReactNode;
  defaultValue?: string;
  value?: string;
  inputStyle?: string;
  readonly?: boolean;
  autoFocus?: boolean;
  autoComplete?: TextInputProps["autoComplete"];
  textContentType?: TextInputProps["textContentType"];
  bottomSheet?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  textAlignVertical?: TextInputProps["textAlignVertical"];
};

const Input = ({
  placeholder,
  label,
  keyboardType,
  errorText,
  startElement,
  endElement,
  className,
  secureTextEntry,
  isError,
  readonly,
  defaultValue,
  value,
  inputStyle,
  autoFocus,
  autoComplete,
  textContentType,
  bottomSheet,
  multiline,
  numberOfLines,
  textAlignVertical,
  onChange,
  onChangeText,
}: inputTypes) => {
  const inputClassName = twMerge(
    multiline
      ? "w-full h-32 px-4 py-3 outline-none"
      : "w-[90%] h-full px-4 py-4 outline-none",
    "text-black",
    inputStyle,
  );
  const inputProps: TextInputProps = {
    defaultValue,
    value,
    autoFocus,
    autoComplete,
    textContentType,
    secureTextEntry,
    keyboardType,
    onChange,
    onChangeText,
    placeholder,
    placeholderTextColor: "gray",
    readOnly: readonly,
    multiline,
    numberOfLines,
    textAlignVertical: textAlignVertical ?? (multiline ? "top" : undefined),
  };

  return (
    <View className="w-full gap-2">
      <TextGroup.Span className="ml-2 text-lg text-black">
        {label}
      </TextGroup.Span>
      <View
        className={twMerge(
          `w-full gap-1 flex-row items-center justify-between p-1 rounded-full bg-gray-50 border border-gray-200 dark:border-gray-700
            ${isError ? "border-red-500 dark:border-red-400" : "border-gray-300 dark:border-gray-700"}`,
          className,
          multiline && "items-start rounded-2xl",
        )}
      >
        {startElement}
        {bottomSheet ? (
          <BottomSheetTextInput {...inputProps} className={inputClassName} />
        ) : (
          <TextInput {...inputProps} className={inputClassName} />
        )}
        {endElement}
      </View>
      <Label className="text-red-500 dark:text-red-400 text-xs select-none">
        {errorText}
      </Label>
    </View>
  );
};

const Search = ({
  placeholder,
  label,
  keyboardType,
  errorText,
  startElement,
  endElement,
  className,
  secureTextEntry,
  isError,
  defaultValue,
  value,
  autoFocus,
  onChange,
  onChangeText,
}: inputTypes) => {
  return (
    <View
      className={
        "gap-1 flex-row items-center justify-between p-1 rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-gray-700"
      }
    >
      {startElement}
      <TextInput
        className={twMerge(
          "w-[70%] h-full px-4 py-4 outline-none text-black dark:text-white",
          className,
        )}
        defaultValue={defaultValue}
        value={value}
        autoFocus={autoFocus}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        onChange={onChange}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={"gray"}
      />
      {endElement}
    </View>
  );
};

export const InputGroup = {
  Input,
  Search,
};
