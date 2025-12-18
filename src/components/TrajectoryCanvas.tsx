import React, { useRef, useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import type { BlockState } from '../blocks/types';
import { computeTrajectory, VIEW_RADIUS, MAX_ITERATIONS, ESCAPE_RADIUS } from '../math/fractal';
import { Complex } from '../math/Complex';
import { BLOCKS } from '../blocks/registry';

interface TrajectoryCanvasProps {
  blocks: BlockState[];
  width: number;
  height: number;
}

export const TrajectoryCanvas: React.FC<TrajectoryCanvasProps> = ({ blocks, width, height }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [startPoint, setStartPoint] = useState<Complex | null>(null);

  // Make canvas square based on the smaller dimension
  const canvasSize = Math.min(width, height);

  // Coordinate conversion helpers
  const scale = canvasSize / (VIEW_RADIUS * 2); 
  const offsetX = canvasSize / 2;
  const offsetY = canvasSize / 2;

  const toCanvas = (z: Complex) => {
    const x = z.re * scale + offsetX;
    const y = -z.im * scale + offsetY; // Flip Y
    return { x, y };
  };

  const fromCanvas = (cx: number, cy: number) => {
    const re = (cx - offsetX) / scale;
    const im = -(cy - offsetY) / scale;
    return new Complex(re, im);
  };

  const drawArrow = (ctx: CanvasRenderingContext2D, from: {x: number, y: number}, to: {x: number, y: number}, color: string) => {
    const headLength = 8;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const angle = Math.atan2(dy, dx);
    const length = Math.sqrt(dx*dx + dy*dy);

    if (length < 1) return; // Don't draw tiny arrows
    
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(to.x, to.y);
    ctx.lineTo(to.x - headLength * Math.cos(angle - Math.PI / 6), to.y - headLength * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(to.x - headLength * Math.cos(angle + Math.PI / 6), to.y - headLength * Math.sin(angle + Math.PI / 6));
    ctx.lineTo(to.x, to.y);
    ctx.fillStyle = color;
    ctx.fill();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.clearRect(0, 0, canvasSize, canvasSize);

    // --- Render Faint Fractal Background ---
    const imageData = ctx.createImageData(canvasSize, canvasSize);
    const data = imageData.data;
    const escapeSq = ESCAPE_RADIUS * ESCAPE_RADIUS;
    
    // Pre-bind for speed
    const chain = blocks.map(b => {
      const def = BLOCKS[b.type];
      if (def.prepare) {
          return { apply: def.prepare(b.params), params: b.params };
      }
      return { apply: def.apply, params: b.params };
    });

    for (let py = 0; py < canvasSize; py++) {
      const y0 = -(py - offsetY) / scale;
      for (let px = 0; px < canvasSize; px++) {
        const x0 = (px - offsetX) / scale;
        
        let z = new Complex(x0, y0);
        const initialZ = z; 
        
        let escaped = false;

        for (let i = 0; i < MAX_ITERATIONS; i++) {
          if (z.magnitudeSquared() > escapeSq) {
            escaped = true;
            break;
          }
          for (let k = 0; k < chain.length; k++) {
             z = chain[k].apply(z, chain[k].params, initialZ);
          }
        }

        const index = (py * canvasSize + px) * 4;
        
        if (escaped) {
          // White background
          data[index] = 255;
          data[index + 1] = 255;
          data[index + 2] = 255;
          data[index + 3] = 255; 
        } else {
          // Convergent set - Faint Black (Light Grey)
          data[index] = 230; // Very light grey
          data[index + 1] = 230;
          data[index + 2] = 230;
          data[index + 3] = 255;
        }
      }
    }
    ctx.putImageData(imageData, 0, 0);

    // Draw axes (overlay on top of background)
    ctx.beginPath();
    ctx.strokeStyle = '#ccc';
    ctx.moveTo(0, offsetY);
    ctx.lineTo(canvasSize, offsetY);
    ctx.moveTo(offsetX, 0);
    ctx.lineTo(offsetX, canvasSize);
    ctx.stroke();

    // Draw unit circle (reference)
    ctx.beginPath();
    ctx.strokeStyle = '#ddd';
    ctx.arc(offsetX, offsetY, scale, 0, 2 * Math.PI);
    ctx.stroke();

    if (!startPoint) return;

    const trajectory = computeTrajectory(startPoint, blocks, 20);
    
    // Draw connections
    for (let i = 0; i < trajectory.length - 1; i++) {
      const p1 = toCanvas(trajectory[i].value);
      const p2 = toCanvas(trajectory[i+1].value);
      drawArrow(ctx, p1, p2, '#888'); 
    }

    // Draw points
    let iterationCount = 0;
    trajectory.forEach((pt) => {
      const { x, y } = toCanvas(pt.value);
      
      if (pt.isEnd) {
        // Main iteration point
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, 2 * Math.PI);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        ctx.fillStyle = '#333';
        ctx.font = '9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(iterationCount.toString(), x, y);
        iterationCount++;
      } else {
        // Substep
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, 2 * Math.PI);
        ctx.fillStyle = '#aaa'; // Lighter dot
        ctx.fill();
      }
    });

  }, [blocks, canvasSize, startPoint, scale, offsetX, offsetY]);

  const handleClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    
    // Scale mouse coordinates to match canvas internal resolution
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    setStartPoint(fromCanvas(x, y));
  };

  return (
    <div className="trajectory-viewer">
      <div className="trajectory-header">
        <h3>Trajectory Viewer</h3>
        <span style={{fontSize: '0.8rem', color: '#666'}}>Click to trace a point</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#e0e0e0', width: '100%', height: '100%' }}>
        <canvas
          ref={canvasRef}
          width={canvasSize}
          height={canvasSize}
          onClick={handleClick}
          style={{ display: 'block', border: 'none', background: 'white', cursor: 'crosshair' }}
        />
      </div>
    </div>
  );
};
