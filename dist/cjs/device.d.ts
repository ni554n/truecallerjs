import { type DeviceIdentity, type DeviceModel } from "./data/phones.js";
/**
 * Create a new device identity (device ID plus a realistic Android model).
 *
 * The Android app keeps one identity per installation. Create one with this
 * function, store it next to your installationId, and pass it to `login()`
 * and `checkCredentials()` so every request presents the same device.
 */
declare function createDevice(model?: Partial<DeviceModel>): DeviceIdentity;
export { createDevice };
export type { DeviceIdentity, DeviceModel };
