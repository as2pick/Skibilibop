export const formatSpeed = (metersPerSecond: number) =>
    (metersPerSecond * 3.6).toFixed(1).replace(".", ",");
