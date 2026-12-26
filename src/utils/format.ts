export const formatSpeed = (metersPerSecond: number) =>
    (metersPerSecond * 3.6).toFixed(1).replace(".", ",");
export const formatKm = (meters: number) =>
    `${(meters / 1000).toFixed(1).replace(".", ",")} km`;

