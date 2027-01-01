import { createContext, useContext, useLayoutEffect } from "react";
import { useLatestRef } from "./useLatestRef.js";

type RegisterBack = (
  handler: () => void,
  layer: "overlay" | "route",
) => () => void;

const key = Symbol.for("bb.android-back-context.v1");
const shared: typeof globalThis & {
  [key]?: React.Context<RegisterBack | null>;
} = globalThis;
export const AndroidBackContext = (shared[key] ??=
  createContext<RegisterBack | null>(null));

export function useAndroidBack(
  active: boolean,
  handler: () => void,
  layer: "overlay" | "route" = "overlay",
) {
  const register = useContext(AndroidBackContext);
  const latest = useLatestRef(handler);
  useLayoutEffect(() => {
    if (active && register) return register(() => latest.current(), layer);
  }, [active, register, latest, layer]);
}
