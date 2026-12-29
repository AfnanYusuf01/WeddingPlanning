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

/** Compact editorial dark-studio device controls designed to sit cleanly in the top bar. */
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
    shortLabel: string;
    icon: ReactNode;
  }[] = [
    {
      key: "mobile",
      label: "Mobile (390px)",
      shortLabel: "HP",
      icon: <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      key: "tablet",
      label: "Tablet (768px)",
      shortLabel: "Tablet",
      icon: <Tablet className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      key: "desktop",
      label: "Desktop",
      shortLabel: "Desktop",
      icon: <Monitor className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  ];

  return (
    <div className={cn("flex shrink-0 items-center justify-center gap-1.5 sm:flex-nowrap", className)}>
      <div
        role="group"
        aria-label="Pilih ukuran layar preview"
        className="inline-flex rounded-full border border-[#E2C17A]/22 bg-[#231B16] p-0.5"
      >
        {quickButtons.map((btn) => {
          const pressed = controller.selectedPreset === btn.key;
          return (
            <button
              key={btn.key}
              type="button"
              aria-pressed={pressed}
              aria-label={btn.label}
              onClick={() => controller.applyPreset(btn.key)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 font-editorial text-[11.5px] font-medium whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]",
                pressed
                  ? "bg-[#E2C17A] font-semibold text-[#18120E] shadow-xs"
                  : "text-[#D9CFC2] hover:text-[#FAF3EA]"
              )}
            >
              {btn.icon}
              <span className="hidden 2xl:inline">{btn.label}</span>
              <span className="2xl:hidden">{btn.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="hidden items-center gap-1 rounded-full border border-[#FAF3EA]/14 bg-[#231B16] px-2 py-1 2xl:inline-flex">
        <Laptop className="h-3.5 w-3.5 text-[#E2C17A]" aria-hidden="true" />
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
          className="cursor-pointer bg-transparent font-editorial text-[11px] font-medium text-[#FAF3EA] focus-visible:outline-none [&>option]:bg-[#1B1511] [&>option]:text-[#FAF3EA]"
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

      <div className="hidden items-center gap-2 rounded-full border border-[#FAF3EA]/14 bg-[#231B16] px-2.5 py-1 md:inline-flex">
        <SlidersHorizontal
          className="h-3 w-3 text-[#E2C17A]"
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
          className="h-1 w-14 cursor-pointer appearance-none rounded-full bg-[#FAF3EA]/22 accent-[#E2C17A] xl:w-16"
        />
        <span
          data-testid="preview-width-readout"
          className="min-w-[42px] text-center font-editorial text-[10.5px] font-semibold text-[#E2C17A] tabular-nums"
        >
          {controller.isFullDesktop ? "Full" : `${controller.numericDisplayWidth}px`}
        </span>
      </div>

      <button
        type="button"
        onClick={controller.reload}
        title="Muat ulang animasi preview"
        aria-label="Muat ulang animasi preview"
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#FAF3EA]/18 bg-[#231B16] text-[#E6DDD0] transition-colors hover:border-[#E2C17A] hover:text-[#E2C17A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

/** Refined dark-studio viewport bezel with adaptive phone, tablet, and browser chrome. */
export function ResizableIframeCanvas({
  src,
  title,
  controller,
  variant = "modal",
  ambientImage,
  ambientGlow = "rgba(226,193,122,0.2)",
  className,
}: {
  src: string;
  title: string;
  controller: ResponsiveViewportController;
  variant?: "modal" | "studio";
  ambientImage?: string;
  ambientGlow?: string;
  className?: string;
}) {
  const iframeKey = `${src}-${controller.reloadNonce}`;
  const isPhoneShape = !controller.isFullDesktop && controller.numericDisplayWidth <= 480;
  const isTabletShape =
    !controller.isFullDesktop &&
    controller.numericDisplayWidth > 480 &&
    controller.numericDisplayWidth <= 860;

  return (
    <div
      ref={controller.stageRef}
      className={cn(
        "relative flex min-h-0 flex-1 items-center justify-center overflow-x-auto overflow-y-hidden p-0 sm:p-5 lg:p-6",
        variant === "modal" && "rounded-3xl border border-[#E2C17A]/20 bg-[#140F0D] shadow-inner",
        controller.isDragging && "select-none",
        className
      )}
    >
      {/* Subtle ambient background glow & artwork inside modal mode */}
      {variant === "modal" && ambientImage ? (
        <img
          src={ambientImage}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-22"
        />
      ) : null}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(52% 52% at 50% 48%, ${ambientGlow}, transparent 75%)`,
        }}
      />

      <div
        className={cn(
          "relative z-10 flex h-full max-w-full items-center justify-center",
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
            "relative max-w-full overflow-hidden bg-[#1D1714] sm:box-content sm:shadow-[0_38px_88px_-24px_rgba(0,0,0,0.84),0_0_0_1px_rgba(226,193,122,0.34)]",
            isPhoneShape &&
              "rounded-none border-0 sm:rounded-[44px] sm:border-[8px] sm:border-[#1F1916]",
            isTabletShape && "rounded-[26px] border-[7px] border-[#1F1916]",
            !isPhoneShape &&
              !isTabletShape &&
              "rounded-[18px] border border-[#E2C17A]/34",
            controller.isFullDesktop && "box-border min-w-0 flex-1",
            !controller.isDragging &&
              "transition-[width,border-radius] duration-200 motion-reduce:transition-none"
          )}
        >
          {/* Phone hardware notch */}
          {isPhoneShape ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-1/2 z-20 hidden h-[11px] w-[58px] -translate-x-1/2 rounded-full bg-[#0C0908] shadow-[0_1px_0_rgba(255,255,255,0.08)] sm:block"
            />
          ) : null}

          {/* Subtle Desktop/Laptop window top bar */}
          {!isPhoneShape && !isTabletShape ? (
            <div
              aria-hidden="true"
              className="flex h-7 items-center gap-1.5 border-b border-[#FAF3EA]/10 bg-[#1B1512] px-3.5"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#E2C17A]/40" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FAF3EA]/18" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FAF3EA]/12" />
              <span className="ml-2 truncate font-editorial text-[10px] tracking-[0.12em] text-[#A99E92] uppercase">
                {title}
              </span>
            </div>
          ) : null}

          {/* Inner iframe container */}
          <div className="relative bg-[#1B1512]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center gap-2.5 bg-[#191310] font-editorial text-xs font-medium text-[#E7C882]"
            >
              <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#E2C17A]/25 border-t-[#E2C17A]" />
              <span>Memuat Undangan 3D...</span>
            </div>
            <iframe
              key={iframeKey}
              src={src}
              title={title}
              className={cn(
                "relative z-10 block w-full bg-transparent",
                variant === "studio"
                  ? isPhoneShape
                    ? "h-[calc(100dvh-132px)] min-h-[540px] sm:h-[min(764px,calc(100dvh-118px))]"
                    : isTabletShape
                      ? "h-[calc(100dvh-136px)] min-h-[540px]"
                      : "h-[calc(100dvh-142px)] min-h-[540px]"
                  : "h-[520px] sm:h-[580px]",
                controller.isDragging && "pointer-events-none"
              )}
            />
          </div>
        </div>

        {/* Tactile Edge Resize Handle */}
        <button
          type="button"
          onPointerDown={controller.startEdgeDrag}
          aria-label="Tarik untuk resize lebar perangkat"
          title="Tarik kiri atau kanan untuk resize ukuran perangkat"
          className="ml-2.5 hidden h-28 w-5 shrink-0 cursor-ew-resize items-center justify-center rounded-full border border-[#E2C17A]/28 bg-[#221A15]/90 text-[#E2C17A] shadow-md transition-colors hover:border-[#E2C17A] hover:bg-[#7A283A] hover:text-[#FAF3EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A] sm:inline-flex"
        >
          <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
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
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#E2C17A]/20 bg-[#18120F] p-2.5 shadow-xs sm:px-3.5">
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
