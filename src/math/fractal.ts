import { Complex } from "./Complex";
import type { BlockState } from "../blocks/types";
import { BLOCKS } from "../blocks/registry";

export const ESCAPE_RADIUS = 4;
export const MAX_ITERATIONS = 50;
export const VIEW_RADIUS = 2.5; // 5x5 window -> [-2.5, 2.5]

export function runBlockChain(z: Complex, blocks: BlockState[], z0: Complex): Complex {
  let current = z;
  for (const block of blocks) {
    const def = BLOCKS[block.type];
    if (def) {
      current = def.apply(current, block.params, z0);
    }
  }
  return current;
}

export interface TrajectoryPoint {
  value: Complex;
  isEnd: boolean; // True if this point is the result of a full iteration (z_n)
  blockIndex: number; // Which block produced this point (0-indexed within chain)
}

export function computeTrajectory(
  z0: Complex,
  blocks: BlockState[],
  maxIter: number
): TrajectoryPoint[] {
  const points: TrajectoryPoint[] = [];
  let z = z0; // This is the moving point z_n
  const initialZ = z0; // This is the constant z_0 for "add c" block (Mandelbrot set usually starts with z=0 and c=pixel)
  
  // Wait, for Mandelbrot set: z_{n+1} = z_n^2 + c where c is the pixel coordinate and z_0 = 0.
  // For Julia set: z_{n+1} = z_n^2 + c where c is constant and z_0 is the pixel coordinate.
  
  // If we are drawing the Mandelbrot set using this block system:
  // The user would setup blocks: Square, Add C.
  // We need to decide what "Add C" means.
  // Usually in this viewer, "z" is initialized to the pixel coordinate (or click coordinate).
  // So for Julia: start z = pixel, iterate z -> z^2 + const.
  // For Mandelbrot: start z = 0, iterate z -> z^2 + pixel.
  
  // BUT the current architecture initializes z to the pixel coordinate.
  // To support Mandelbrot, we probably want the user to be able to say "Add Initial Z".
  // And for the standard Mandelbrot image, we actually iterate z starting at 0, using the pixel as the parameter.
  // HOWEVER, the `FractalCanvas` iterates pixels.
  // If we want to render the Mandelbrot set, we need the iteration to be:
  // z = 0;
  // c = pixel;
  // loop { z = z*z + c }
  
  // BUT our system is setup as:
  // z = pixel;
  // loop { z = f(z) }
  
  // If we want to support Mandelbrot in this "z = pixel" framework, we can do:
  // z_{n+1} = z_n^2 + z_0
  // If z_0 is the pixel, then this is the iteration for the Mandelbrot set IF we start with z_n = 0.
  // But we start with z_n = pixel.
  // The iteration z -> z^2 + z_0 starting with z=z_0 gives the sequence:
  // z_0
  // z_0^2 + z_0
  // (z_0^2 + z_0)^2 + z_0
  // ...
  // This IS the sequence for the Mandelbrot set for point c = z_0 (since starting at 0 -> 0^2+c = c = z_0).
  // So yes, if we add a block "Add Initial Z", and the user sets up "Square, Add Initial Z", 
  // then for every pixel z_0, we calculate the orbit starting at z_0 (which is the first iterate of 0).
  // This correctly renders the Mandelbrot set!
  
  // So we just need to pass z0 (the initial value of the trajectory) to the apply function.

  // Add initial point
  points.push({ value: z, isEnd: true, blockIndex: -1 });

  for (let i = 0; i < maxIter; i++) {
    if (z.magnitudeSquared() > ESCAPE_RADIUS * ESCAPE_RADIUS) break;

    for (let b = 0; b < blocks.length; b++) {
      const block = blocks[b];
      const def = BLOCKS[block.type];
      if (def) {
        z = def.apply(z, block.params, initialZ);
        points.push({
          value: z,
          isEnd: b === blocks.length - 1,
          blockIndex: b
        });
      }
    }
  }
  return points;
}

export function isConvergent(z0: Complex, blocks: BlockState[]): boolean {
  let z = z0;
  for (let i = 0; i < MAX_ITERATIONS; i++) {
    if (z.magnitudeSquared() > ESCAPE_RADIUS * ESCAPE_RADIUS) {
      return false;
    }
    z = runBlockChain(z, blocks, z0);
  }
  return true;
}
