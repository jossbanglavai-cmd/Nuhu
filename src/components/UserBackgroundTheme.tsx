import React, { useEffect, useRef, useState } from 'react';
import { BackgroundThemeSettings, BgDeviceKey, BgDisplayMode, DeviceBgMedia } from '../types';
import { fetchChunkedBgVideo } from '../services/storeService';

interface Props {
  bgTheme?: BackgroundThemeSettings;
  isDark?: boolean;
  deviceType?: BgDeviceKey;
}

export interface ResolvedBgTheme {
  isActive: boolean;
  mode: BgDisplayMode;
  imageUrl: string;
  videoUrl: string;
  videoSource: 'url' | 'storage' | 'firestore_chunks';
  videoVersion: string;
  videoDocKey: string;
  overlayOpacity: number;
  blurAmount: number;
  glassCards: boolean;
}

export function getDeviceKeyFromWidth(width: number): BgDeviceKey {
  if (width >= 1024) return 'desktop';
  if (width >= 640) return 'tablet';
  return 'mobile';
}

export function useActiveDeviceType(): BgDeviceKey {
  const [device, setDevice] = useState<BgDeviceKey>(() =>
    typeof window !== 'undefined' ? getDeviceKeyFromWidth(window.innerWidth) : 'desktop'
  );

  useEffect(() => {
    const update = () => {
      const next = getDeviceKeyFromWidth(window.innerWidth);
      setDevice((prev) => (prev === next ? prev : next));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return device;
}

export function resolveBgThemeForDevice(
  bgTheme: BackgroundThemeSettings | undefined,
  device: BgDeviceKey
): ResolvedBgTheme {
  const empty: ResolvedBgTheme = {
    isActive: false,
    mode: 'none',
    imageUrl: '',
    videoUrl: '',
    videoSource: 'url',
    videoVersion: '',
    videoDocKey: 'bg_media',
    overlayOpacity: 45,
    blurAmount: 0,
    glassCards: true,
  };

  if (!bgTheme || !bgTheme.enabled) return empty;

  const desktopCfg: DeviceBgMedia = bgTheme.devices?.desktop || {
    mode: bgTheme.mode || 'none',
    imageUrl: bgTheme.imageUrl || '',
    videoUrl: bgTheme.videoUrl || '',
    videoSource: bgTheme.videoSource || 'url',
    videoVersion: bgTheme.videoVersion || '',
    videoDocKey: bgTheme.videoDocKey || 'bg_media_desktop',
    overlayOpacity: bgTheme.overlayOpacity,
    blurAmount: bgTheme.blurAmount,
  };

  let targetCfg: DeviceBgMedia = desktopCfg;
  if (device !== 'desktop') {
    const specific = bgTheme.devices?.[device];
    if (specific && specific.mode && specific.mode !== 'inherit') {
      targetCfg = specific;
    } else {
      targetCfg = desktopCfg;
    }
  }

  const rawMode = targetCfg.mode && targetCfg.mode !== 'inherit'
    ? targetCfg.mode
    : (bgTheme.mode || 'none');

  if (!rawMode || rawMode === 'none') {
    return empty;
  }

  return {
    isActive: true,
    mode: rawMode,
    imageUrl: (targetCfg.imageUrl || '').trim(),
    videoUrl: (targetCfg.videoUrl || '').trim(),
    videoSource: targetCfg.videoSource || 'url',
    videoVersion: targetCfg.videoVersion || '',
    videoDocKey: targetCfg.videoDocKey || `bg_media_${device}`,
    overlayOpacity: typeof targetCfg.overlayOpacity === 'number'
      ? targetCfg.overlayOpacity
      : (typeof bgTheme.overlayOpacity === 'number' ? bgTheme.overlayOpacity : 45),
    blurAmount: typeof targetCfg.blurAmount === 'number'
      ? targetCfg.blurAmount
      : (typeof bgTheme.blurAmount === 'number' ? bgTheme.blurAmount : 0),
    glassCards: bgTheme.glassCards !== undefined ? Boolean(bgTheme.glassCards) : true,
  };
}

const NatureGridCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    interface LeafParticle {
      x: number;
      y: number;
      size: number;
      speedY: number;
      speedX: number;
      angle: number;
      spin: number;
      alpha: number;
      hue: number;
      isLeaf: boolean;
    }

    const count = Math.min(42, Math.max(18, Math.floor(width / 38)));
    const particles: LeafParticle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: i % 3 === 0 ? 7 + Math.random() * 8 : 2 + Math.random() * 3,
      speedY: 0.25 + Math.random() * 0.55,
      speedX: (Math.random() - 0.5) * 0.45,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.018,
      alpha: 0.28 + Math.random() * 0.5,
      hue: 138 + Math.random() * 28,
      isLeaf: i % 3 === 0,
    }));

    let tick = 0;
    const draw = () => {
      tick += 0.012;

      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#04140d');
      grad.addColorStop(0.5, '#072216');
      grad.addColorStop(1, '#030d09');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const glow1 = ctx.createRadialGradient(
        width * (0.25 + Math.sin(tick * 0.6) * 0.06),
        height * (0.3 + Math.cos(tick * 0.5) * 0.05),
        10,
        width * 0.25,
        height * 0.3,
        Math.max(width, height) * 0.55
      );
      glow1.addColorStop(0, 'rgba(16, 185, 129, 0.20)');
      glow1.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = glow1;
      ctx.fillRect(0, 0, width, height);

      const glow2 = ctx.createRadialGradient(
        width * (0.78 + Math.cos(tick * 0.4) * 0.05),
        height * (0.72 + Math.sin(tick * 0.6) * 0.05),
        10,
        width * 0.78,
        height * 0.72,
        Math.max(width, height) * 0.5
      );
      glow2.addColorStop(0, 'rgba(52, 211, 153, 0.14)');
      glow2.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = glow2;
      ctx.fillRect(0, 0, width, height);

      const gridSize = 48;
      const offsetX = (tick * 12) % gridSize;
      const offsetY = (tick * 8) % gridSize;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.09)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -gridSize + offsetX; x < width + gridSize; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = -gridSize + offsetY; y < height + gridSize; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      ctx.fillStyle = 'rgba(110, 231, 183, 0.18)';
      for (let x = -gridSize + offsetX; x < width + gridSize; x += gridSize * 2) {
        for (let y = -gridSize + offsetY; y < height + gridSize; y += gridSize * 2) {
          ctx.fillRect(x - 1, y - 1, 2, 2);
        }
      }

      for (const p of particles) {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(tick + p.angle) * 0.22;
        p.angle += p.spin;

        if (p.y > height + 24) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 24) p.x = -20;
        if (p.x < -24) p.x = width + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        if (p.isLeaf) {
          ctx.fillStyle = `hsla(${p.hue}, 76%, 58%, ${p.alpha * 0.72})`;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.quadraticCurveTo(p.size * 0.9, 0, 0, p.size);
          ctx.quadraticCurveTo(-p.size * 0.9, 0, 0, -p.size);
          ctx.fill();
        } else {
          ctx.fillStyle = `hsla(${p.hue}, 90%, 72%, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
};

export const UserBackgroundTheme: React.FC<Props> = ({ bgTheme, deviceType }) => {
  const detectedDevice = useActiveDeviceType();
  const activeDevice = deviceType || detectedDevice;
  const resolved = resolveBgThemeForDevice(bgTheme, activeDevice);

  const [resolvedVideoSrc, setResolvedVideoSrc] = useState<string>('');
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const wantsVideo = resolved.isActive && (resolved.mode === 'video' || resolved.mode === 'image_and_video');
  const wantsImage = resolved.isActive && (resolved.mode === 'image' || resolved.mode === 'image_and_video');

  useEffect(() => {
    let active = true;
    setVideoReady(false);
    setVideoError(false);

    if (!wantsVideo) {
      setResolvedVideoSrc('');
      return;
    }

    if (resolved.videoSource === 'firestore_chunks') {
      fetchChunkedBgVideo(resolved.videoVersion, resolved.videoDocKey).then((dataUrl) => {
        if (active) {
          setResolvedVideoSrc(dataUrl || resolved.videoUrl || '');
        }
      });
    } else {
      setResolvedVideoSrc(resolved.videoUrl);
    }

    return () => {
      active = false;
    };
  }, [wantsVideo, resolved.videoSource, resolved.videoVersion, resolved.videoDocKey, resolved.videoUrl]);

  if (!resolved.isActive) return null;

  const mediaStyle: React.CSSProperties = resolved.blurAmount > 0
    ? { filter: `blur(${resolved.blurAmount}px)`, transform: 'scale(1.06)' }
    : {};

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#070b12]"
    >
      {/* Animated Preset: Nature Grid Motion */}
      {resolved.mode === 'preset_nature_grid' && (
        <div className="absolute inset-0" style={mediaStyle}>
          <NatureGridCanvas />
        </div>
      )}

      {/* Background Image Layer (used in 'image' and as poster/backdrop in 'image_and_video') */}
      {wantsImage && resolved.imageUrl && (
        <img
          src={resolved.imageUrl}
          alt=""
          style={mediaStyle}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
        />
      )}

      {/* Background Video Layer */}
      {wantsVideo && resolvedVideoSrc && !videoError && (
        <video
          key={`${activeDevice}:${resolvedVideoSrc}`}
          src={resolvedVideoSrc}
          poster={wantsImage && resolved.imageUrl ? resolved.imageUrl : undefined}
          autoPlay
          loop
          muted
          playsInline
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoError(true)}
          style={mediaStyle}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Controlled Scrim Overlay for Readability */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          backgroundColor: `rgba(6, 10, 18, ${(Math.max(0, Math.min(85, resolved.overlayOpacity)) / 100).toFixed(2)})`,
        }}
      />
    </div>
  );
};
