import React, { useRef, useEffect } from 'react';
import type { BlockState } from '../blocks/types';
import { BLOCKS } from '../blocks/registry';
import { Complex } from '../math/Complex';
import { VIEW_RADIUS, MAX_ITERATIONS, ESCAPE_RADIUS } from '../math/fractal';

interface FractalCanvasProps {
  blocks: BlockState[];
  width: number;
  height: number;
}

export const FractalCanvas: React.FC<FractalCanvasProps> = ({ blocks, width, height }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Make canvas square based on the smaller dimension
  const canvasSize = Math.min(width, height);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Optimization: Pre-bind the functions and params
    const chain = blocks.map(b => {
      const def = BLOCKS[b.type];
      if (def.prepare) {
          return { apply: def.prepare(b.params), params: b.params };
      }
      return { apply: def.apply, params: b.params };
    });

    const imageData = ctx.createImageData(canvasSize, canvasSize);
    const data = imageData.data;
    const escapeSq = ESCAPE_RADIUS * ESCAPE_RADIUS;

    // Now the canvas is square, so we can use canvasSize for both dimensions
    const scale = canvasSize / (VIEW_RADIUS * 2); 
    const offsetX = canvasSize / 2;
    const offsetY = canvasSize / 2;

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
        const color = escaped ? 255 : 0; 
        data[index] = color;
        data[index + 1] = color;
        data[index + 2] = color;
        data[index + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }, [blocks, canvasSize]);

  return (
    <div className="fractal-viewer">
      <h3>Fractal Viewer</h3>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#e0e0e0', width: '100%', height: '100%' }}>
         <canvas 
            ref={canvasRef} 
            width={canvasSize} 
            height={canvasSize}
            style={{ display: 'block', border: 'none', background: 'white' }}
          />
      </div>
    </div>
  );
};
