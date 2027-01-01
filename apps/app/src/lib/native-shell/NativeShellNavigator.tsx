import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AndroidBackContext } from "@bb/shared-ui/hooks/use-android-back";
import { getNativeShell, shellReportCapabilities } from "./native-shell";

export function NativeShellNavigator({ children }: { children?: ReactNode }) {
  const shell = getNativeShell();
  const navigate = useNavigate();
  const location = useLocation();
  const handlers = useRef<(() => void)[]>([]);
  const supportsBack =
    shell?.handshake.platform === "android" &&
    shell.handshake.bridgeVersion >= 7;

  const register = useCallback(
    (handler: () => void, layer: "overlay" | "route") => {
      const stack = handlers.current;
      if (layer === "route") stack.unshift(handler);
      else stack.push(handler);
      if (stack.length === 1)
        shellReportCapabilities(["navigate", "android-back"]);
      return () => {
        const index = stack.indexOf(handler);
        if (index < 0) throw new Error("Android Back handler already removed");
        stack.splice(index, 1);
        if (stack.length === 0) shellReportCapabilities(["navigate"]);
      };
    },
    [],
  );

  const openPath = useEffectEvent((path: string) => {
    void navigate(path);
  });

  useLayoutEffect(() => {
    if (shell === null) return;
    const unsubscribe = shell.subscribe((event) => {
      if (event.type === "navigate") openPath(event.path);
      if (event.type === "android-back" && supportsBack) {
        const top = handlers.current.at(-1);
        if (top) top();
        else console.warn("Android Back arrived after the last handler closed");
      }
    });
    return unsubscribe;
  }, [shell, supportsBack]);

  const pageKey = supportsBack ? location.key : null;
  useEffect(() => {
    if (shell !== null) {
      shellReportCapabilities(
        handlers.current.length === 0
          ? ["navigate"]
          : ["navigate", "android-back"],
      );
    }
  }, [shell, pageKey]);

  return (
    <AndroidBackContext.Provider value={supportsBack ? register : null}>
      {children}
    </AndroidBackContext.Provider>
  );
}
