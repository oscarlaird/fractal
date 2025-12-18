import { Complex } from "../math/Complex";
import type { BlockDefinition } from "./types";

// Cache for compiled functions to avoid recompiling on every pixel
const functionCache = new Map<string, Function>();

// Generic function compiler that allows passing different argument names
function getCompiledFunction(code: string, argNames: string[] = ['z', 'z0', 'Complex']): Function {
  const key = code + '::' + argNames.join(',');
  if (functionCache.has(key)) {
    return functionCache.get(key)!;
  }
  
  try {
    const fn = new Function(...argNames, code);
    functionCache.set(key, fn);
    return fn;
  } catch (e) {
    return () => null; 
  }
}

const formatComplex = (c: Complex) => {
  const re = Math.round(c.re * 100) / 100;
  const im = Math.round(c.im * 100) / 100;
  if (im === 0) return `${re}`;
  if (re === 0) return `${im}i`;
  return `(${re} + ${im}i)`;
};

export const BLOCKS: Record<string, BlockDefinition> = {
  square: {
    type: 'square',
    label: 'Square',
    description: 'Squares the current value: z → z²',
    apply: (z) => z.square(),
    format: (prev) => `(${prev})^2`,
    paramSchema: []
  },
  translate: {
    type: 'translate',
    label: 'Translate',
    description: 'Adds a complex constant: z → z + c',
    apply: (z, params) => {
      const c = params.c as Complex;
      return z.add(c || Complex.ZERO);
    },
    format: (prev, params) => {
      const c = params.c as Complex || Complex.ZERO;
      return `${prev} + ${formatComplex(c)}`;
    },
    paramSchema: [
      {
        key: 'c',
        label: 'Offset',
        type: 'complex',
        defaultValue: new Complex(0.35, 0.35) 
      }
    ]
  },
  add_c: {
    type: 'add_c',
    label: 'Add z0',
    description: 'Adds the initial point z0 (for Mandelbrot sets): z → z + z0',
    apply: (z, _params, z0) => {
      return z.add(z0 || Complex.ZERO);
    },
    format: (prev) => `${prev} + z_0`,
    paramSchema: []
  },
  custom_complex: {
    type: 'custom_complex',
    label: 'Custom (Complex)',
    description: 'Execute custom JavaScript code acting on complex numbers.',
    apply: (z, params, z0) => {
        const code = params.code as string;
        if (!code || !code.trim()) return z;
        const fn = getCompiledFunction(code);
        try {
            const result = fn(z, z0 || Complex.ZERO, Complex);
            return (result instanceof Complex) ? result : z;
        } catch { return z; }
    },
    prepare: (params) => {
        const code = params.code as string;
        if (!code || !code.trim()) return (z) => z;
        const fn = getCompiledFunction(code);
        return (z, _p, z0) => {
             try {
                const result = fn(z, z0 || Complex.ZERO, Complex);
                return (result instanceof Complex) ? result : z;
             } catch { return z; }
        };
    },
    format: (prev) => `f_{custom}(${prev})`,
    paramSchema: [
      {
        key: 'code',
        label: 'Code (return new Complex)',
        type: 'text',
        defaultValue: 'return z.square().add(z0);'
      }
    ]
  },
  custom_cartesian: {
    type: 'custom_cartesian',
    label: 'Custom (Cartesian)',
    description: 'Execute custom JavaScript code acting on x and y coordinates.',
    apply: (z, params, z0) => {
        const code = params.code as string;
        if (!code || !code.trim()) return z;
        const fn = getCompiledFunction(code, ['x', 'y', 'z0']);
        try {
            const res = fn(z.re, z.im, z0 || Complex.ZERO);
            if (Array.isArray(res) && res.length >= 2) {
                return new Complex(res[0], res[1]);
            }
            if (res && typeof res === 'object' && 'x' in res && 'y' in res) {
                return new Complex(res.x, res.y);
            }
            return z;
        } catch { return z; }
    },
    prepare: (params) => {
        const code = params.code as string;
        if (!code || !code.trim()) return (z) => z;
        const fn = getCompiledFunction(code, ['x', 'y', 'z0']);
        return (z, _p, z0) => {
             try {
                const res = fn(z.re, z.im, z0 || Complex.ZERO);
                if (Array.isArray(res) && res.length >= 2) {
                    return new Complex(res[0], res[1]);
                }
                if (res && typeof res === 'object' && 'x' in res && 'y' in res) {
                    return new Complex(res.x, res.y);
                }
                return z;
             } catch { return z; }
        };
    },
    format: (prev) => `f_{cart}(${prev})`,
    paramSchema: [
      {
        key: 'code',
        label: 'Code (return [newX, newY] or {x, y})',
        type: 'text',
        defaultValue: 'return [x * x - y * y, 2 * x * y];'
      }
    ]
  },
  custom_polar: {
    type: 'custom_polar',
    label: 'Custom (Polar)',
    description: 'Execute custom JavaScript code acting on radius and angle.',
    apply: (z, params, z0) => {
        const code = params.code as string;
        if (!code || !code.trim()) return z;
        const fn = getCompiledFunction(code, ['r', 'theta', 'z0']);
        try {
            const r = Math.sqrt(z.re * z.re + z.im * z.im);
            const theta = Math.atan2(z.im, z.re);
            const res = fn(r, theta, z0 || Complex.ZERO);
            
            if (Array.isArray(res) && res.length >= 2) {
                const newR = res[0];
                const newTheta = res[1];
                return new Complex(newR * Math.cos(newTheta), newR * Math.sin(newTheta));
            }
            if (res && typeof res === 'object' && 'r' in res && 'theta' in res) {
                 const newR = res.r;
                 const newTheta = res.theta;
                 return new Complex(newR * Math.cos(newTheta), newR * Math.sin(newTheta));
            }
            return z;
        } catch { return z; }
    },
    prepare: (params) => {
        const code = params.code as string;
        if (!code || !code.trim()) return (z) => z;
        const fn = getCompiledFunction(code, ['r', 'theta', 'z0']);
        return (z, _p, z0) => {
             try {
                const r = Math.sqrt(z.re * z.re + z.im * z.im);
                const theta = Math.atan2(z.im, z.re);
                const res = fn(r, theta, z0 || Complex.ZERO);
                
                if (Array.isArray(res) && res.length >= 2) {
                    const newR = res[0];
                    const newTheta = res[1];
                    return new Complex(newR * Math.cos(newTheta), newR * Math.sin(newTheta));
                }
                if (res && typeof res === 'object' && 'r' in res && 'theta' in res) {
                    const newR = res.r;
                    const newTheta = res.theta;
                    return new Complex(newR * Math.cos(newTheta), newR * Math.sin(newTheta));
                }
                return z;
             } catch { return z; }
        };
    },
    format: (prev) => `f_{polar}(${prev})`,
    paramSchema: [
      {
        key: 'code',
        label: 'Code (return [newR, newTheta] or {r, theta})',
        type: 'text',
        defaultValue: 'return [r * r, 2 * theta];'
      }
    ]
  },
  re: {
    type: 're',
    label: 'Real Part',
    description: 'Keeps only the real part: z → Re(z)',
    apply: (z) => new Complex(z.re, 0),
    format: (prev) => `Re(${prev})`,
    paramSchema: []
  },
  im: {
    type: 'im',
    label: 'Imaginary Part',
    description: 'Maps z to its imaginary part (as a real number on the x-axis, effectively): z → i*Im(z) [Implementation maps to y-coord on complex plane? Check implementation]',
    // Implementation: new Complex(0, z.im). This maps x+iy -> 0+iy.
    apply: (z) => new Complex(0, z.im), 
    format: (prev) => `i \\cdot Im(${prev})`,
    paramSchema: []
  },
  abs: {
    type: 'abs',
    label: 'Absolute Value',
    description: 'Takes absolute value of components: z → |Re(z)| + i|Im(z)|',
    apply: (z) => {
        return new Complex(Math.abs(z.re), Math.abs(z.im));
    },
    format: (prev) => `|Re(${prev})| + i|Im(${prev})|`,
    paramSchema: []
  }
};

export const DEFAULT_BLOCKS = [
  BLOCKS.square,
  BLOCKS.translate
];
