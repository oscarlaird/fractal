import { useState } from 'react';
import { BlockEditor } from './components/BlockEditor';
import { FractalCanvas } from './components/FractalCanvas';
import { TrajectoryCanvas } from './components/TrajectoryCanvas';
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

  return (
    <div className="app-container">
      <div className="left-panel">
        <BlockEditor blocks={blocks} onChange={setBlocks} />
      </div>
      <div className="right-panel">
        <div className="top-half">
          <TrajectoryCanvas blocks={blocks} width={800} height={500} />
        </div>
        <div className="bottom-half">
          <FractalCanvas blocks={blocks} width={800} height={500} />
        </div>
      </div>
    </div>
  );
}

export default App;
