
import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { QRConfig } from '../types';

interface QRPreviewProps {
  config: QRConfig;
  cta?: string;
}

const QRPreview: React.FC<QRPreviewProps> = ({ config, cta }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    const renderQR = async () => {
      if (canvasRef.current) {
        try {
          await QRCode.toCanvas(canvasRef.current, config.value || ' ', {
            width: config.size,
            margin: config.margin,
            color: {
              dark: config.fgColor,
              light: config.bgColor,
            },
            errorCorrectionLevel: config.level,
          });

          if (config.logoUrl && canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
              const img = new Image();
              img.src = config.logoUrl;
              await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = reject;
              });

              const qrSize = config.size;
              const logoScale = (config.logoSize || 20) / 100;
              const logoSize = qrSize * logoScale;
              const x = (qrSize - logoSize) / 2;
              const y = (qrSize - logoSize) / 2;

              ctx.fillStyle = config.bgColor;
              ctx.beginPath();
              const padding = logoSize * 0.1;
              ctx.roundRect(x - padding, y - padding, logoSize + padding * 2, logoSize + padding * 2, 8);
              ctx.fill();

              ctx.drawImage(img, x, y, logoSize, logoSize);
            }
          }
        } catch (error) {
          console.error('QR Render Error:', error);
        }
      }
    };

    renderQR();
  }, [config]);

  const downloadQR = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `qrcode-${Date.now()}.png`;
    link.href = url;
    link.click();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(config.value);
      setCopying(true);
      setTimeout(() => setCopying(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const shareQR = async () => {
    if (!canvasRef.current) return;

    if (navigator.share && navigator.canShare) {
      try {
        const blob = await new Promise<Blob | null>((resolve) => 
          canvasRef.current?.toBlob(resolve, 'image/png')
        );
        
        if (blob) {
          const file = new File([blob], 'qrcode.png', { type: 'image/png' });
          const shareData = {
            title: 'My QR Code',
            text: `Check out this QR code I created with QR Studio: ${config.value}`,
            files: [file],
          };

          if (navigator.canShare(shareData)) {
            await navigator.share(shareData);
            return;
          }
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error('Share failed', err);
        } else {
          return; // User cancelled
        }
      }
    }
    
    setShowShareMenu(true);
  };

  const socialShare = (platform: string) => {
    const text = encodeURIComponent(`Check out this QR code: ${config.value}`);
    const url = encodeURIComponent(config.value);
    
    let shareUrl = '';
    switch (platform) {
      case 'x':
        shareUrl = `https://twitter.com/intent/tweet?text=${text}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
        break;
      case 'email':
        shareUrl = `mailto:?subject=Shared QR Code&body=${text}`;
        break;
    }
    
    if (shareUrl) window.open(shareUrl, '_blank');
    setShowShareMenu(false);
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="p-8 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 flex flex-col items-center relative overflow-hidden group">
        <div className="absolute inset-0 bg-blue-50 dark:bg-blue-900/10 opacity-0 group-hover:opacity-20 transition-opacity pointer-events-none"></div>
        <canvas ref={canvasRef} className="max-w-full h-auto rounded-lg" style={{ width: '100%', height: 'auto' }} />
        {cta && (
          <p className="mt-4 text-center font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest text-sm">
            {cta}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 w-full max-w-sm">
        <div className="flex gap-3">
          <button
            onClick={downloadQR}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-blue-200 dark:shadow-blue-900/20 transition-all flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-download"></i>
            Download
          </button>
          <button
            onClick={shareQR}
            className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-800 text-slate-700 dark:text-slate-200 font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-share-nodes"></i>
            Share
          </button>
        </div>

        <button
          onClick={handleCopyLink}
          className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 font-medium py-2 rounded-lg text-xs transition-colors flex items-center justify-center gap-2"
        >
          {copying ? (
            <><i className="fa-solid fa-check text-green-500"></i> Copied Content</>
          ) : (
            <><i className="fa-solid fa-copy"></i> Copy QR Content</>
          )}
        </button>
      </div>
      
      {showShareMenu && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-xs shadow-2xl animate-in zoom-in-95 duration-200 border dark:border-slate-800">
            <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-4 text-center">Share QR Code</h4>
            <div className="grid grid-cols-3 gap-4 mb-6">
              <button onClick={() => socialShare('x')} className="flex flex-col items-center gap-2 group">
                <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <i className="fa-brands fa-x-twitter text-xl"></i>
                </div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">X / TWITTER</span>
              </button>
              <button onClick={() => socialShare('linkedin')} className="flex flex-col items-center gap-2 group">
                <div className="w-12 h-12 bg-blue-700 text-white rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <i className="fa-brands fa-linkedin-in text-xl"></i>
                </div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">LINKEDIN</span>
              </button>
              <button onClick={() => socialShare('email')} className="flex flex-col items-center gap-2 group">
                <div className="w-12 h-12 bg-slate-600 text-white rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <i className="fa-solid fa-envelope text-xl"></i>
                </div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">EMAIL</span>
              </button>
            </div>
            <button 
              onClick={() => setShowShareMenu(false)}
              className="w-full py-2 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold rounded-xl text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      
      <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
        Scan preview with your smartphone camera
      </p>
    </div>
  );
};

export default QRPreview;
