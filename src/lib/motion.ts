import type { Transition } from "framer-motion";

/** The one easing curve, shared by CSS (`--ease`) and Motion. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Feedback and small state changes. */
export const T_FAST: Transition = { duration: 0.15, ease: EASE_OUT };

/** Things that enter or expand. */
export const T_BASE: Transition = { duration: 0.2, ease: EASE_OUT };
