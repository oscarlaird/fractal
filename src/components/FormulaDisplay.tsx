import React, { useEffect, useRef } from 'react';
import katex from 'katex';
import type { BlockState } from '../blocks/types';
import { BLOCKS } from '../blocks/registry';

interface FormulaDisplayProps {
  blocks: BlockState[];
}

export const FormulaDisplay: React.FC<FormulaDisplayProps> = ({ blocks }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // We want to show the iteration formula: z_{n+1} = f(z_n)
    // So we start with "z_n" or "z" as the input.
    let current = 'z';

    for (const block of blocks) {
      const def = BLOCKS[block.type];
      if (def && def.format) {
        current = def.format(current, block.params);
      }
    }

    const formula = `z_{n+1} = ${current}`;

    try {
      katex.render(formula, containerRef.current, {
        throwOnError: false,
        displayMode: true
      });
    } catch (e) {
      console.error(e);
    }
  }, [blocks]);

  return <div ref={containerRef} className="formula-display" style={{minHeight: '40px', padding: '10px'}} />;
};
