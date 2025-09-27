import { useEffect, useRef } from 'react';

interface KronosEarthAvatarProps {
  size?: number;
  className?: string;
}

export function KronosEarthAvatar({ size = 200, className = '' }: KronosEarthAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = size;
    canvas.height = size;

    let rotation = 0;

    const animate = () => {
      ctx.clearRect(0, 0, size, size);

      // Create gradient for the earth curvature
      const gradient = ctx.createRadialGradient(
        size / 2, size / 2, 0,
        size / 2, size / 2, size / 2
      );
      
      // Bluish-purple gradient
      gradient.addColorStop(0, 'rgba(138, 43, 226, 0.9)'); // Violet center
      gradient.addColorStop(0.3, 'rgba(75, 0, 130, 0.8)'); // Indigo
      gradient.addColorStop(0.6, 'rgba(0, 100, 200, 0.7)'); // Blue
      gradient.addColorStop(0.8, 'rgba(30, 144, 255, 0.5)'); // Dodger blue
      gradient.addColorStop(1, 'rgba(173, 216, 230, 0.2)'); // Light blue fade

      // Draw the main sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, (size / 2) - 10, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Add rotating glow effect
      const glowGradient = ctx.createRadialGradient(
        size / 2, size / 2, (size / 2) - 20,
        size / 2, size / 2, size / 2
      );
      
      const glowIntensity = 0.3 + 0.2 * Math.sin(rotation * 0.02);
      glowGradient.addColorStop(0, `rgba(138, 43, 226, ${glowIntensity})`);
      glowGradient.addColorStop(0.5, `rgba(75, 0, 130, ${glowIntensity * 0.6})`);
      glowGradient.addColorStop(1, `rgba(0, 100, 200, ${glowIntensity * 0.3})`);

      ctx.beginPath();
      ctx.arc(size / 2, size / 2, (size / 2) - 5, 0, Math.PI * 2);
      ctx.fillStyle = glowGradient;
      ctx.globalCompositeOperation = 'screen';
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      // Add curved surface details to simulate earth curvature
      ctx.save();
      ctx.translate(size / 2, size / 2);
      ctx.rotate(rotation * 0.005);

      // Draw curved lines to simulate earth surface
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI * 2) / 8;
        const radius = (size / 2) - 15;
        
        ctx.save();
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 + 0.05 * Math.sin(rotation * 0.01 + i)})`;
        ctx.lineWidth = 1;
        ctx.arc(0, 0, radius * 0.7, -Math.PI / 6, Math.PI / 6);
        ctx.stroke();
        ctx.restore();
      }

      // Add orbital rings
      for (let ring = 0; ring < 3; ring++) {
        const ringRadius = (size / 2) - 20 + ring * 8;
        const opacity = 0.15 - ring * 0.03;
        
        ctx.save();
        ctx.rotate(rotation * 0.003 * (ring + 1));
        ctx.beginPath();
        ctx.strokeStyle = `rgba(173, 216, 230, ${opacity})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 10]);
        ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();

      // Add atmospheric glow
      const atmosphereGradient = ctx.createRadialGradient(
        size / 2, size / 2, (size / 2) - 15,
        size / 2, size / 2, size / 2 + 10
      );
      
      atmosphereGradient.addColorStop(0, 'rgba(138, 43, 226, 0)');
      atmosphereGradient.addColorStop(0.8, 'rgba(75, 0, 130, 0.1)');
      atmosphereGradient.addColorStop(1, 'rgba(0, 100, 200, 0.2)');

      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 + 5, 0, Math.PI * 2);
      ctx.fillStyle = atmosphereGradient;
      ctx.fill();

      // Add central "K" logo
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.font = `bold ${size * 0.15}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('K', size / 2, size / 2);
      ctx.restore();

      ctx.restore();
      
      rotation++;
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [size]);

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="rounded-full"
        style={{
          filter: 'drop-shadow(0 0 20px rgba(138, 43, 226, 0.3))',
        }}
      />
    </div>
  );
}