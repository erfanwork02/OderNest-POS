export const canAccessKitchen = (role) => role === "Kitchen" || role === "Admin";
export const isPreparing = (status) => /^in[\s-]*progress$/i.test(status || "");
export const isKitchenReady = (status) => /^ready$/i.test(status || "");
export const isKitchenCompleted = (status) => /^completed$/i.test(status || "");
