import { useState, useRef } from 'react';
import 'katex/dist/katex.min.css';
import { BlockEditor } from './components/BlockEditor';
import { FractalCanvas } from './components/FractalCanvas';
import { TrajectoryCanvas } from './components/TrajectoryCanvas';
import { FormulaDisplay } from './components/FormulaDisplay';
import { useContainerDimensions } from './hooks/useContainerDimensions';
import type { BlockState } from './blocks/types';
import { Complex } from './math/Complex';
import './App.css';

function App() {
  const [blocks, setBlocks] = useState<BlockState[]>([
    {
      id: '1',
      type: 'square',
      params: {}
    },
    {
      id: '2',
      type: 'translate',
      params: {
        c: new Complex(0.35, 0.35)
      }
    }
  ]);

  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const topDim = useContainerDimensions(topRef);
  const bottomDim = useContainerDimensions(bottomRef);

  return (
    <div className="app-container">
      <div className="left-panel">
        <BlockEditor blocks={blocks} onChange={setBlocks} />
      </div>
      <div className="right-panel">
        <div className="formula-bar">
          <FormulaDisplay blocks={blocks} />
        </div>
        <div className="canvas-container">
          <div className="top-half" ref={topRef}>
            {topDim.width > 0 && (
              <TrajectoryCanvas 
                blocks={blocks} 
                width={topDim.width} 
                height={topDim.height} 
              />
            )}
          </div>
          <div className="bottom-half" ref={bottomRef}>
            {bottomDim.width > 0 && (
              <FractalCanvas 
                blocks={blocks} 
                width={bottomDim.width} 
                height={bottomDim.height} 
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
