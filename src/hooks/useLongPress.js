import { useCallback, useRef } from "react";

/**
 * @param {() => void} onLongPress
 * @param {{ ms?: number }} [opts]
 */
export function useLongPress(onLongPress, opts = {}) {
  const ms = opts.ms ?? 520;
  const timer = useRef(null);
  const fired = useRef(false);

  const clear = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  const start = useCallback(
    (e) => {
      if (e && typeof e.button === "number" && e.button !== 0) return;
      clear();
      fired.current = false;
      timer.current = setTimeout(() => {
        fired.current = true;
        onLongPress();
      }, ms);
    },
    [clear, onLongPress, ms],
  );

  const end = useCallback(() => {
    clear();
  }, [clear]);

  const consumeIfLongPress = useCallback(() => {
    if (fired.current) {
      fired.current = false;
      return true;
    }
    return false;
  }, []);

  return {
    longPressHandlers: {
      onPointerDown: start,
      onPointerUp: end,
      onPointerCancel: end,
      onPointerLeave: end,
    },
    consumeIfLongPress,
  };
}
