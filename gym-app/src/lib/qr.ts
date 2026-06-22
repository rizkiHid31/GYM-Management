import QRCode from "qrcode";
import { v4 as uuidv4 } from "uuid";

export function generateToken(): string {
  return `GYM-${uuidv4()}`;
}

export async function generateQRDataURL(token: string): Promise<string> {
  return QRCode.toDataURL(token, {
    width: 400,
    margin: 2,
    color: { dark: "#000000", light: "#FFFFFF" },
  });
}

export async function generateQRBuffer(token: string): Promise<Buffer> {
  return QRCode.toBuffer(token, {
    width: 400,
    margin: 2,
  });
}
