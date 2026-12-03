import type { InvitationTemplateProps } from "@adans/shared";
import dynamic from "next/dynamic";
import { createElement, type ComponentType } from "react";
import { classicPaperConfig } from "./classic-paper/config";
import { floralGardenConfig } from "./floral-garden/config";
import { lovelisseConfig } from "./lovelisse/config";
import { luxuriousJavaneseConfig } from "./luxurious-javanese/config";
import {
  modernMinimalConfig,
  type TemplateConfig,
} from "./modern-minimal/config";
import { romanticGothicConfig } from "./romantic-gothic/config";
import { seriKesumaConfig } from "./seri-kesuma/config";
import { traditionalJavaConfig } from "./traditional-java/config";

export type TemplateComponent = ComponentType<InvitationTemplateProps>;

const TEMPLATE_CONFIGS: Record<string, TemplateConfig> = {
  "modern-minimal": modernMinimalConfig,
  "classic-paper": classicPaperConfig,
  "floral-garden": floralGardenConfig,
  "traditional-java": traditionalJavaConfig,
  "luxurious-javanese": luxuriousJavaneseConfig,
  "seri-kesuma": seriKesumaConfig,
  "romantic-gothic": romanticGothicConfig,
  lovelisse: lovelisseConfig,
};

const TEMPLATE_LOADERS: Record<
  string,
  () => Promise<{ default: TemplateComponent }>
> = {
  "modern-minimal": () => import("./modern-minimal"),
  "classic-paper": () => import("./classic-paper"),
  "floral-garden": () => import("./floral-garden"),
  "traditional-java": () => import("./traditional-java"),
  "luxurious-javanese": () => import("./luxurious-javanese"),
  "seri-kesuma": () => import("./seri-kesuma"),
  "romantic-gothic": () => import("./romantic-gothic"),
  lovelisse: () => import("./lovelisse"),
};

function TemplateLoadingFallback() {
  return createElement(
    "div",
    { className: "flex min-h-dvh items-center justify-center bg-zinc-50 px-6" },
    createElement(
      "div",
      {
        className:
          "w-full max-w-[430px] border border-zinc-200 bg-white p-10 text-center",
      },
      createElement(
        "p",
        {
          className:
            "text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500",
        },
        "Memuat Undangan"
      )
    )
  );
}

const TEMPLATE_DYNAMIC_COMPONENTS: Record<string, TemplateComponent> = {
  "modern-minimal": dynamic(() => import("./modern-minimal"), {
    loading: TemplateLoadingFallback,
  }),
  "classic-paper": dynamic(() => import("./classic-paper"), {
    loading: TemplateLoadingFallback,
  }),
  "floral-garden": dynamic(() => import("./floral-garden"), {
    loading: TemplateLoadingFallback,
  }),
  "traditional-java": dynamic(() => import("./traditional-java"), {
    loading: TemplateLoadingFallback,
  }),
  "luxurious-javanese": dynamic(() => import("./luxurious-javanese"), {
    loading: TemplateLoadingFallback,
  }),
  "seri-kesuma": dynamic(() => import("./seri-kesuma"), {
    loading: TemplateLoadingFallback,
  }),
  "romantic-gothic": dynamic(() => import("./romantic-gothic"), {
    loading: TemplateLoadingFallback,
  }),
  lovelisse: dynamic(() => import("./lovelisse"), {
    loading: TemplateLoadingFallback,
  }),
};

export const REGISTERED_TEMPLATE_SLUGS = Object.keys(TEMPLATE_CONFIGS);

export function isRegisteredTemplateSlug(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(TEMPLATE_CONFIGS, slug);
}

export function getTemplateConfig(slug: string): TemplateConfig | null {
  return TEMPLATE_CONFIGS[slug] ?? null;
}

export function getDynamicTemplate(slug: string): TemplateComponent | null {
  return TEMPLATE_DYNAMIC_COMPONENTS[slug] ?? null;
}

export async function loadTemplateComponent(
  slug: string
): Promise<TemplateComponent | null> {
  const loader = TEMPLATE_LOADERS[slug];
  if (!loader) {
    return null;
  }
  const mod = await loader();
  return mod.default;
}
