// Shared types for HTML slide generation
// This file has NO "use server" directive — it's safe to import from client components

export type SlideOutline = {
  slideNo?: string;
  slidePoint?: string;
  outline?: string;
  title?: string;
};

export type DesignStyle = {
  colors: {
    primary?: string;
    secondary?: string;
    background?: string;
    text?: string;
    accent?: string;
    [key: string]: string | undefined;
  };
  designGuide: string;
  styleName: string;
};

export type GeneratedSlide = {
  code: string;
  slideIndex: number;
};
