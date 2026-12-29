"use client";

import {
  GripVertical,
  Laptop,
  Monitor,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Tablet,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";

export type DevicePresetKey =
  | "mobile-compact"
  | "mobile"
  | "mobile-plus"
  | "tablet"
  | "laptop"
  | "desktop";

export interface DevicePreset {
  key: DevicePresetKey;
  label: string;
  selectLabel: string;
  category: "mobile" | "tablet" | "desktop";
  widthPx: number | null;
}

export const DEVICE_PRESETS: readonly DevicePreset[] = [
  {
    key: "mobile-compact",
    label: "Compact (360px)",
    selectLabel: "Small 360px",
    category: "mobile",
    widthPx: 360,
  },
  {
    key: "mobile",
    label: "Mobile (390px)",
    selectLabel: "Phone 390px",
    category: "mobile",
    widthPx: 390,
  },
  {
    key: "mobile-plus",
    label: "Large (430px)",
    selectLabel: "Large 430px",
    category: "mobile",
    widthPx: 430,
  },
  {
    key: "tablet",
    label: "Tablet (768px)",
    selectLabel: "Tablet 768px",
    category: "tablet",
    widthPx: 768,
  },
  {
    key: "laptop",
    label: "Laptop (1024px)",
    selectLabel: "Laptop 1024px",
    category: "desktop",
    widthPx: 1024,
  },
  {
    key: "desktop",
    label: "Desktop",
    selectLabel: "Desktop 100%",
    category: "desktop",
    widthPx: null,
  },
] as const;

const MIN_VIEWPORT_WIDTH = 320;
const MAX_VIEWPORT_WIDTH = 1360;

function clampWidth(value: number): number {
  return Math.max(MIN_VIEWPORT_WIDTH, Math.min(MAX_VIEWPORT_WIDTH, Math.round(value)));
}

export interface ResponsiveViewportController {
  selectedPreset: DevicePresetKey | "custom";
  customWidthPx: number;
  isFullDesktop: boolean;
  frameCssWidth: string;
  numericDisplayWidth: number;
  reloadNonce: number;
  isDragging: boolean;
  stageRef: RefObject<HTMLDivElement | null>;
  frameRef: RefObject<HTMLDivElement | null>;
  applyPreset: (key: DevicePresetKey) => void;
  handleSliderChange: (nextRaw: number) => void;
  startEdgeDrag: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  reload: () => void;
}

/** Shared state & pointer-drag controller for device presets and free width resizing. */
export function useResponsiveViewport(): ResponsiveViewportController {
  const [selectedPreset, setSelectedPreset] = useState<DevicePresetKey | "custom">("mobile");
  const [customWidthPx, setCustomWidthPx] = useState<number>(390);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{ startX: number; startWidth: number } | null>(null);

  const activePreset =
    selectedPreset === "custom"
      ? null
      : (DEVICE_PRESETS.find((item) => item.key === selectedPreset) ?? DEVICE_PRESETS[1]);

  const isFullDesktop = activePreset?.key === "desktop";
  const frameCssWidth = isFullDesktop
    ? "100%"
    : `${activePreset?.widthPx ?? customWidthPx}px`;
  const numericDisplayWidth = activePreset?.widthPx ?? customWidthPx;

  useEffect(() => {
    if (!isDragging) {
      return;
    }

    function handlePointerMove(event: PointerEvent) {
      const state = dragStateRef.current;
      if (!state) return;
      const deltaX = event.clientX - state.startX;
      const nextWidth = clampWidth(state.startWidth + deltaX * 2);
      setSelectedPreset("custom");
      setCustomWidthPx(nextWidth);
    }

    function handlePointerUp() {
      dragStateRef.current = null;
      setIsDragging(false);
    }

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [isDragging]);

  function applyPreset(key: DevicePresetKey) {
    const preset = DEVICE_PRESETS.find((item) => item.key === key);
    if (!preset) return;
    setSelectedPreset(key);
    if (preset.widthPx !== null) {
      setCustomWidthPx(preset.widthPx);
    } else if (stageRef.current) {
      const stageWidth = Math.round(stageRef.current.clientWidth - 48);
      if (stageWidth >= MIN_VIEWPORT_WIDTH) {
        setCustomWidthPx(clampWidth(stageWidth));
      }
    }
  }

  function handleSliderChange(nextRaw: number) {
    const clamped = clampWidth(nextRaw);
    setSelectedPreset("custom");
    setCustomWidthPx(clamped);
  }

  function startEdgeDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    const measuredWidth =
      frameRef.current?.getBoundingClientRect().width ||
      (isFullDesktop ? 1024 : numericDisplayWidth);
    dragStateRef.current = {
      startX: event.clientX,
      startWidth: clampWidth(measuredWidth),
    };
    setSelectedPreset("custom");
    setCustomWidthPx(clampWidth(measuredWidth));
    setIsDragging(true);
  }

  function reload() {
    setReloadNonce((n) => n + 1);
  }

  return {
    selectedPreset,
    customWidthPx,
    isFullDesktop,
    frameCssWidth,
    numericDisplayWidth,
    reloadNonce,
    isDragging,
    stageRef,
    frameRef,
    applyPreset,
    handleSliderChange,
    startEdgeDrag,
    reload,
  };
}

/** Compact inline toolbar controls designed to sit cleanly inside a navbar or modal bar. */
export function DeviceViewportControls({
  controller,
  className,
}: {
  controller: ResponsiveViewportController;
  className?: string;
}) {
  const deviceSelectId = useId();
  const sliderId = useId();

  const quickButtons: readonly {
    key: DevicePresetKey;
    label: string;
    icon: ReactNode;
  }[] = [
    {
      key: "mobile",
      label: "Mobile (390px)",
      icon: <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      key: "tablet",
      label: "Tablet (768px)",
      icon: <Tablet className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      key: "desktop",
      label: "Desktop",
      icon: <Monitor className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  ];

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5 sm:gap-2", className)}>
      <div
        role="group"
        aria-label="Pilih ukuran layar preview"
        className="inline-flex rounded-full border border-[rgba(19,58,39,0.14)] bg-[#E6EFE9] p-0.5"
      >
        {quickButtons.map((btn) => {
          const pressed = controller.selectedPreset === btn.key;
          return (
            <button
              key={btn.key}
              type="button"
              aria-pressed={pressed}
              onClick={() => controller.applyPreset(btn.key)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-1",
                pressed
                  ? "bg-[#133A27] text-[#FBCFE8] shadow-sm"
                  : "text-[#3A4A41] hover:text-[#101C15]"
              )}
            >
              {btn.icon}
              <span>{btn.label}</span>
            </button>
          );
        })}
      </div>

      <div className="inline-flex items-center gap-1 rounded-full border border-[rgba(19,58,39,0.15)] bg-[#EFF6F1] px-2 py-1">
        <Laptop className="h-3.5 w-3.5 text-[#133A27]" aria-hidden="true" />
        <label htmlFor={deviceSelectId} className="sr-only">
          Pilih preset perangkat
        </label>
        <select
          id={deviceSelectId}
          aria-label="Pilih preset perangkat"
          value={controller.selectedPreset}
          onChange={(event) => {
            const value = event.target.value;
            if (value !== "custom") {
              controller.applyPreset(value as DevicePresetKey);
            }
          }}
          className="cursor-pointer bg-transparent text-xs font-bold text-[#101C15] focus-visible:outline-none"
        >
          {DEVICE_PRESETS.map((preset) => (
            <option key={preset.key} value={preset.key}>
              {preset.selectLabel}
            </option>
          ))}
          {controller.selectedPreset === "custom" ? (
            <option value="custom">Custom · {controller.customWidthPx}px</option>
          ) : null}
        </select>
      </div>

      <div className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(19,58,39,0.14)] bg-[#EFF6F1] px-2 py-1">
        <SlidersHorizontal
          className="h-3.5 w-3.5 text-[#C81E56]"
          aria-hidden="true"
        />
        <label htmlFor={sliderId} className="sr-only">
          Resize lebar preview
        </label>
        <input
          id={sliderId}
          type="range"
          aria-label="Resize lebar preview"
          min={MIN_VIEWPORT_WIDTH}
          max={MAX_VIEWPORT_WIDTH}
          step={10}
          value={
            controller.isFullDesktop ? 1280 : controller.numericDisplayWidth
          }
          onChange={(event) =>
            controller.handleSliderChange(Number(event.target.value))
          }
          className="h-1.5 w-14 cursor-pointer accent-[#C81E56] sm:w-20"
        />
        <span
          data-testid="preview-width-readout"
          className="min-w-[44px] rounded-full bg-[#FCE7F0] px-1.5 py-0.5 text-center text-[11px] font-extrabold text-[#9D174D] tabular-nums"
        >
          {controller.isFullDesktop ? "Full" : `${controller.numericDisplayWidth}px`}
        </span>
      </div>

      <button
        type="button"
        onClick={controller.reload}
        title="Muat ulang animasi preview"
        aria-label="Muat ulang animasi preview"
        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[rgba(19,58,39,0.16)] bg-white text-[#133A27] transition-colors hover:border-[#C81E56] hover:bg-[#FCE7F0] hover:text-[#9D174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-1"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

/** Centered deep botanical green viewport container with resizable iframe bezel. */
export function ResizableIframeCanvas({
  src,
  title,
  controller,
  variant = "modal",
  className,
}: {
  src: string;
  title: string;
  controller: ResponsiveViewportController;
  variant?: "modal" | "studio";
  className?: string;
}) {
  const iframeKey = `${src}-${controller.reloadNonce}`;

  return (
    <div
      ref={controller.stageRef}
      className={cn(
        "perspective-1200 relative flex flex-1 justify-center overflow-x-auto bg-[#133A27] p-3 sm:p-5",
        variant === "modal" && "rounded-3xl border border-[#133A27]/20 shadow-inner",
        controller.isDragging && "select-none",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#F472B6]/15 via-[#FBCFE8]/10 to-[#8EE8B6]/15 blur-3xl"
      />

      <div
        className={cn(
          "relative flex max-w-full items-stretch justify-center",
          controller.isFullDesktop && "w-full"
        )}
      >
        <div
          ref={controller.frameRef}
          data-testid="preview-viewport-frame"
          style={{
            width: controller.frameCssWidth,
          }}
          className={cn(
            "relative max-w-full overflow-hidden rounded-[24px] border-2 border-[#F9A8D4]/45 bg-white shadow-[0_24px_48px_rgba(0,0,0,0.45)]",
            controller.isFullDesktop && "min-w-0 flex-1",
            !controller.isDragging &&
              "transition-[width] duration-200 motion-reduce:transition-none"
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center gap-2 text-xs font-bold text-[#133A27]"
          >
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#FCE7F0] border-t-[#C81E56]" />
            <span>Memuat Preview Template...</span>
          </div>
          <iframe
            key={iframeKey}
            src={src}
            title={title}
            className={cn(
              "relative z-10 block w-full bg-transparent",
              variant === "studio"
                ? "h-[max(560px,calc(100dvh-96px))]"
                : "h-[500px] sm:h-[560px]",
              controller.isDragging && "pointer-events-none"
            )}
          />
        </div>

        <button
          type="button"
          onPointerDown={controller.startEdgeDrag}
          aria-label="Tarik untuk resize lebar perangkat"
          title="Tarik kiri atau kanan untuk resize ukuran perangkat"
          className="ml-2 hidden w-5 shrink-0 cursor-ew-resize items-center justify-center rounded-full border border-[#F9A8D4]/30 bg-[#1B4D35]/90 text-[#FBCFE8] transition-colors hover:border-[#FBCFE8] hover:bg-[#C81E56] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBCFE8] sm:inline-flex"
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export interface ResponsivePreviewStageProps {
  src: string;
  title: string;
  variant?: "modal" | "studio";
  toolbarActions?: ReactNode;
  className?: string;
}

export function ResponsivePreviewStage({
  src,
  title,
  variant = "modal",
  toolbarActions,
  className,
}: ResponsivePreviewStageProps) {
  const controller = useResponsiveViewport();

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[rgba(19,58,39,0.12)] bg-white p-2.5 shadow-xs sm:px-3.5">
        <DeviceViewportControls controller={controller} />
        {toolbarActions ? (
          <div className="flex flex-wrap items-center gap-2">{toolbarActions}</div>
        ) : null}
      </div>

      <ResizableIframeCanvas
        src={src}
        title={title}
        controller={controller}
        variant={variant}
      />
    </div>
  );
}
