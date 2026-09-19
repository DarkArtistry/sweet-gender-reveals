export interface DesignOption {
  id: string;
  label: string;
  preview: string; // default image path
}

export const DESIGNS: DesignOption[] = [
  { id: "classic-v1", label: "Classic", preview: "/assets/cupcake1-default.png" },
  { id: "classic-v2", label: "Chocolate", preview: "/assets/cupcake2-default.png" },
  { id: "classic-v3", label: "Confetti", preview: "/assets/cupcake3-default.png" },
];

export function getDesignPrefix(designId?: string): string {
  switch (designId) {
    case "classic-v2": return "cupcake2";
    case "classic-v3": return "cupcake3";
    default: return "cupcake1";
  }
}
