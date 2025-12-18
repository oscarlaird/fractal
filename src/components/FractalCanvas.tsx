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

    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;
    const escapeSq = ESCAPE_RADIUS * ESCAPE_RADIUS;

    const scale = width / (VIEW_RADIUS * 2); 
    const offsetX = width / 2;
    const offsetY = height / 2;

    for (let py = 0; py < height; py++) {
      // Map pixel y to complex Im (y), note canvas y increases downwards, math y increases upwards
      const y0 = -(py - offsetY) / scale;
      
      for (let px = 0; px < width; px++) {
        const x0 = (px - offsetX) / scale;
        
        let z = new Complex(x0, y0);
        // We need the initial z (z0) for blocks like "add_c" (Mandelbrot)
        // In this viewer, the initial z corresponds to the pixel coordinate.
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

        const index = (py * width + px) * 4;
        const color = escaped ? 255 : 0; // White if escaped, Black if convergent
        data[index] = color;
        data[index + 1] = color;
        data[index + 2] = color;
        data[index + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }, [blocks, width, height]);

  // Handle resizing or responsive width if needed later
  return (
    <div className="fractal-viewer">
      <h3>Fractal Viewer</h3>
      <div style={{ width: '100%', height: '100%', minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f0f0' }}>
         <canvas 
            ref={canvasRef} 
            width={width} 
            height={height}
            style={{ maxWidth: '100%', height: 'auto', border: '1px solid #ccc', background: 'white' }}
          />
      </div>
    </div>
  );
};
