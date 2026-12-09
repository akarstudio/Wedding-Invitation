import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { AlertCircle } from 'lucide-react';
import { isSafeHttpUrl } from '../../utils/validation';

interface InvitationQrCodeProps {
  directionsUrl: string;
  fgColor: string;
  borderColor: string;
  isDarkCard?: boolean;
}

export const InvitationQrCode: React.FC<InvitationQrCodeProps> = ({
  directionsUrl,
  fgColor,
  borderColor,
  isDarkCard = false,
}) => {
  const cleanUrl = directionsUrl.trim();
  const hasValidUrl = Boolean(cleanUrl) && isSafeHttpUrl(cleanUrl);

  if (!hasValidUrl) {
    return (
      <div
        className="mx-auto max-w-xs rounded-none border px-4 py-4 text-center"
        style={{
          borderColor,
          backgroundColor: isDarkCard ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
        }}
      >
        <AlertCircle className="w-5 h-5 mx-auto mb-1.5 opacity-70" style={{ color: fgColor }} />
        <p className="text-xs leading-relaxed opacity-80" style={{ color: fgColor }}>
          QR code will appear once a Google Maps Directions URL is added.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div
        className="p-3 rounded-none border bg-white inline-flex items-center justify-center shadow-xs"
        style={{ borderColor }}
      >
        <QRCodeSVG
          value={cleanUrl}
          size={136}
          level="M"
          bgColor="#FFFFFF"
          fgColor="#1B4332"
          title="QR Code for Google Maps Venue Directions"
        />
      </div>
    </div>
  );
};
