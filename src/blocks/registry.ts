import { Complex } from "../math/Complex";
import type { BlockDefinition } from "./types";

export const BLOCKS: Record<string, BlockDefinition> = {
  square: {
    type: 'square',
    label: 'Square',
    apply: (z) => z.square(),
    paramSchema: []
  },
  translate: {
    type: 'translate',
    label: 'Translate',
    apply: (z, params) => {
      const c = params.c as Complex;
      return z.add(c || Complex.ZERO);
    },
    paramSchema: [
      {
        key: 'c',
        label: 'Offset',
        type: 'complex',
        defaultValue: new Complex(0.35, 0.35) // Nice default for Julia
      }
    ]
  },
  add_c: {
    type: 'add_c',
    label: 'Add z0 (Mandelbrot)',
    apply: (z, _params, z0) => {
      // We need to pass the initial point z0 down to the blocks.
      // Currently the signature is apply(z, params).
      // We need to update the BlockDefinition signature to include z0.
      return z.add(z0 || Complex.ZERO);
    },
    paramSchema: []
  },
  re: {
    type: 're',
    label: 'Real Part',
    apply: (z) => new Complex(z.re, 0),
    paramSchema: []
  },
  im: {
    type: 'im',
    label: 'Imaginary Part',
    apply: (z) => new Complex(0, z.im), 
    paramSchema: []
  },
  abs: {
    type: 'abs',
    label: 'Absolute Value',
    apply: (z) => {
        return new Complex(Math.abs(z.re), Math.abs(z.im));
    },
    paramSchema: []
  }
};

export const DEFAULT_BLOCKS = [
  BLOCKS.square,
  BLOCKS.translate
];
