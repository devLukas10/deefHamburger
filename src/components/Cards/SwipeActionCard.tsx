import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Animated, PanResponder, View } from "react-native";

type SharedProps = {
  children: ReactNode;
  className?: string;
};

type RevealActionsProps = SharedProps & {
  mode?: "reveal";
  rightActions: ReactNode;
  actionWidth?: number;
  onComplete?: () => void;
};

type CompleteSwipeProps = SharedProps & {
  mode: "complete";
  onComplete: () => void;
  rightActions?: never;
  actionWidth?: never;
};

type SwipeActionCardProps = RevealActionsProps | CompleteSwipeProps;

export function SwipeActionCard(props: SwipeActionCardProps) {
  const [containerWidth, setContainerWidth] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [translateX] = useState(() => new Animated.Value(0));
  const mode = props.mode ?? "reveal";
  const actionWidth = mode === "reveal" ? (props.actionWidth ?? 112) : 0;
  const completeAction = props.onComplete;
  const maxDrag =
    mode === "complete" || completeAction ? containerWidth : actionWidth;
  const startOffset = mode === "reveal" && isOpen ? -actionWidth : 0;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 6 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_, gesture) => {
          const nextOffset = Math.min(
            0,
            Math.max(-maxDrag, startOffset + gesture.dx),
          );
          translateX.setValue(nextOffset);
        },
        onPanResponderRelease: (_, gesture) => {
          const nextOffset = Math.min(
            0,
            Math.max(-maxDrag, startOffset + gesture.dx),
          );

          if (
            (mode === "complete" || completeAction) &&
            maxDrag > 0 &&
            Math.abs(nextOffset) >= maxDrag * 0.82
          ) {
            Animated.timing(translateX, {
              toValue: -maxDrag,
              duration: 180,
              useNativeDriver: true,
            }).start(({ finished }) => {
              if (finished) completeAction?.();
            });
            return;
          }

          if (mode === "complete") {
            Animated.spring(translateX, {
              toValue: 0,
              useNativeDriver: true,
            }).start();
            return;
          }

          const shouldOpen = Math.abs(nextOffset) >= actionWidth * 0.45;
          setIsOpen(shouldOpen);
          Animated.spring(translateX, {
            toValue: shouldOpen ? -actionWidth : 0,
            damping: 18,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
      }),
    [
      actionWidth,
      completeAction,
      maxDrag,
      mode,
      startOffset,
      translateX,
    ],
  );

  return (
    <View
      className="relative overflow-hidden"
      onLayout={(event) => setContainerWidth(event.nativeEvent.layout.width)}
    >
      {mode === "reveal" ? (
        <View
          className="absolute bottom-0 right-0 top-0 items-center justify-center"
          style={{ width: actionWidth }}
        >
          {props.rightActions}
        </View>
      ) : null}
      <Animated.View
        {...panResponder.panHandlers}
        className={props.className}
        style={{ transform: [{ translateX }] }}
      >
        {props.children}
      </Animated.View>
    </View>
  );
}
