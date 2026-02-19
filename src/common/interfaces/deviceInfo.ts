export interface DeviceInfo {
  ip: string | null;
  geo: any | null;
  browser: any;
  os: any;
  deviceType : "console" | "desktop" | "embedded" | "mobile" | "smarttv" | "tablet" | "wearable" | "xr";
  fingerprint : any
}