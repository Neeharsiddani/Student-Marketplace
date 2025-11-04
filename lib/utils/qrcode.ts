/**
 * Generate QR code data URL for a product
 * Uses QRCode.js library approach (can be replaced with qrcode library if needed)
 */

export async function generateQRCode(text: string): Promise<string> {
  // Simple QR code generation using canvas
  // For production, consider using a library like 'qrcode' or 'qrcode.react'
  
  // For now, we'll use a QR code API service or generate via canvas
  // Using a simple approach with qr-server.com API (free, no auth needed)
  
  try {
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(text)}`;
    return qrUrl;
  } catch (error) {
    console.error('Error generating QR code:', error);
    // Fallback: return empty string or placeholder
    return '';
  }
}

/**
 * Generate QR code for a product URL
 */
export function generateProductQR(productId: string): string {
  if (typeof window !== 'undefined') {
    const productUrl = `${window.location.origin}/products/${productId}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(productUrl)}`;
  }
  return '';
}


