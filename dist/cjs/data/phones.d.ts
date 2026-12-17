declare const phones_list: {
    manufacturer: string;
    model: string;
}[];
interface DeviceModel {
    manufacturer: string;
    model: string;
}
/** A persistent device identity: reuse it for every call on one account. */
interface DeviceIdentity extends DeviceModel {
    deviceId: string;
}
declare function getRandomDevice(): DeviceModel;
/**
 * Default device model for callers that do not supply one. It is picked once
 * per process; persist a {@link DeviceIdentity} (see `createDevice()`) to keep
 * the same identity across processes.
 */
declare const device: DeviceModel;
export { device, phones_list, getRandomDevice };
export type { DeviceModel, DeviceIdentity };
