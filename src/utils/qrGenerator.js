import { QRCodeSVG } from 'qrcode.react';
import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a JSON payload for QR code
 * @param {number} points - Points value
 * @param {number|null} amount - Amount in BRL (optional)
 * @param {number|null} pointsPerReal - Points per R$
 * @returns {Object} QR code payload
 */
export const generateQrPayload = (points, amount = null) => {
  return {
    points,                  // pontos totais
    amountReais: amount,     // valor em dinheiro utilizado
    token: uuidv4(),
    timestamp: Math.floor(Date.now() / 1000), // epoch (segundos)
    date: new Date().toISOString()            // data completa
  };
};

/**
 * Convert payload object to JSON string
 * @param {Object} payload - QR code payload
 * @returns {string} JSON string
 */
export const payloadToJson = (payload) => {
  return JSON.stringify(payload);
};

/**
 * QR Code React Component
 */
export const QRCode = ({ value, size = 256, ...props }) => {
  return (
    <QRCodeSVG
      value={value}
      size={size}
      level="H"
      includeMargin={true}
      {...props}
    />
  );
};

/**
 * Download QR code as PNG
 */
export const downloadQrAsPng = (qrCodeId, filename = 'qr-code.png') => {
  if (qrCodeId.startsWith('data:')) {
    const link = document.createElement('a');
    link.download = filename;
    link.href = qrCodeId;
    link.click();
    return;
  }

  const containerElement = document.getElementById(qrCodeId);
  if (!containerElement) return;

  const svgElement = containerElement.querySelector('svg');
  if (!svgElement) return;

  const svgData = new XMLSerializer().serializeToString(svgElement);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const img = new Image();

  img.onload = () => {
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);

    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = filename;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    });
  };

  img.src =
    'data:image/svg+xml;base64,' +
    btoa(unescape(encodeURIComponent(svgData)));
};
