import { SlopeDifficulty } from "@/stats/compute";

export const SLOPES_LEVELS: Record<SlopeDifficulty, { color: string }> = {
    verte: { color: "#2E9E44" },
    bleue: { color: "#1565C0" },
    rouge: { color: "#D32F2F" },
    noire: { color: "#111111" },
    inconnue: { color: "#F57C00" },
};
