import type { Href } from "expo-router";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type OtpFlowOptions<TData> = {
  data: TData;
  destinePath: Href;
  routeReplace: boolean;
  destinationLabel: string;
  demoCode?: string;
  expiresInSeconds?: number;
  confirmCode: (code: string, data: TData) => Promise<boolean>;
  resendCode: (data: TData) => Promise<void>;
};

export type ActiveOtpFlow = {
  data: unknown;
  destinePath: Href;
  routeReplace: boolean;
  destinationLabel: string;
  demoCode?: string;
  expiresInSeconds: number;
  expiresAt: number;
  confirmCode: (code: string) => Promise<boolean>;
  resendCode: () => Promise<void>;
};

type OtpFlowContextValue = {
  flow: ActiveOtpFlow | null;
  beginOtpFlow: <TData>(options: OtpFlowOptions<TData>) => void;
  restartOtpExpiry: () => number | null;
  clearOtpFlow: () => void;
};

const OtpFlowContext = createContext<OtpFlowContextValue | null>(null);

type OtpFlowProviderProps = {
  children: ReactNode;
};

export function OtpFlowProvider({ children }: OtpFlowProviderProps) {
  const [flow, setFlow] = useState<ActiveOtpFlow | null>(null);

  const beginOtpFlow = useCallback(
    <TData,>(options: OtpFlowOptions<TData>) => {
      const expiresInSeconds = options.expiresInSeconds ?? 60;
      if (!Number.isFinite(expiresInSeconds) || expiresInSeconds <= 0) {
        throw new RangeError("OTP expiration must be a positive number of seconds.");
      }

      setFlow({
        data: options.data,
        destinePath: options.destinePath,
        routeReplace: options.routeReplace,
        destinationLabel: options.destinationLabel,
        demoCode: options.demoCode,
        expiresInSeconds,
        expiresAt: Date.now() + expiresInSeconds * 1000,
        confirmCode: (code) => options.confirmCode(code, options.data),
        resendCode: () => options.resendCode(options.data),
      });
    },
    [],
  );

  const restartOtpExpiry = useCallback(() => {
    if (!flow) return null;

    const expiresAt = Date.now() + flow.expiresInSeconds * 1000;
    setFlow((currentFlow) => {
      if (!currentFlow) return currentFlow;
      return { ...currentFlow, expiresAt };
    });
    return expiresAt;
  }, [flow]);

  const clearOtpFlow = useCallback(() => setFlow(null), []);

  const value = useMemo(
    () => ({ flow, beginOtpFlow, restartOtpExpiry, clearOtpFlow }),
    [flow, beginOtpFlow, restartOtpExpiry, clearOtpFlow],
  );

  return (
    <OtpFlowContext.Provider value={value}>{children}</OtpFlowContext.Provider>
  );
}

export function useOtpFlow() {
  const context = useContext(OtpFlowContext);
  if (!context) {
    throw new Error("useOtpFlow must be used within an OtpFlowProvider.");
  }
  return context;
}
