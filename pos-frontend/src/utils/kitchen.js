export const canAccessKitchen = (role) => ["Chef", "Kitchen", "Admin"].includes(role);
export const isPreparing = (status) => /^in[\s-]*progress$/i.test(status || "");
export const isKitchenReady = (status) => /^ready$/i.test(status || "");
export const isKitchenCompleted = (status) => /^completed$/i.test(status || "");
