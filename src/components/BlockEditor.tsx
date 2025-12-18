import React from 'react';
import type { BlockState, BlockConfig } from '../blocks/types';
import { BLOCKS } from '../blocks/registry';
import { Complex } from '../math/Complex';

interface BlockEditorProps {
  blocks: BlockState[];
  onChange: (blocks: BlockState[]) => void;
}

export const BlockEditor: React.FC<BlockEditorProps> = ({ blocks, onChange }) => {
  const addBlock = (type: string) => {
    const def = BLOCKS[type];
    const params: BlockConfig = {};
    
    // Initialize defaults
    def.paramSchema.forEach(p => {
      params[p.key] = p.defaultValue instanceof Complex 
        ? p.defaultValue.clone() 
        : p.defaultValue;
    });

    const newBlock: BlockState = {
      id: crypto.randomUUID(),
      type,
      params
    };
    
    onChange([...blocks, newBlock]);
  };

  const updateBlock = (index: number, newParams: BlockConfig) => {
    const newBlocks = [...blocks];
    newBlocks[index] = { ...newBlocks[index], params: newParams };
    onChange(newBlocks);
  };

  const removeBlock = (index: number) => {
    onChange(blocks.filter((_, i) => i !== index));
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    if (index + direction < 0 || index + direction >= blocks.length) return;
    const newBlocks = [...blocks];
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[index + direction];
    newBlocks[index + direction] = temp;
    onChange(newBlocks);
  };

  return (
    <div className="block-editor">
      <h2>Iteration Formula</h2>
      <p style={{fontSize: '0.9rem', color: '#666', marginBottom: '15px'}}>
        Build your function f(z) by adding blocks. 
        The sequence defines the iteration z<sub>n+1</sub> = f(z<sub>n</sub>).
      </p>

      <div className="blocks-list">
        {blocks.map((block, index) => {
          const def = BLOCKS[block.type];
          return (
            <div key={block.id} className="block-item">
              <div className="block-header">
                <span className="block-title">{index + 1}. {def.label}</span>
                <div className="block-controls">
                  <button onClick={() => moveBlock(index, -1)} disabled={index === 0}>↑</button>
                  <button onClick={() => moveBlock(index, 1)} disabled={index === blocks.length - 1}>↓</button>
                  <button onClick={() => removeBlock(index)} className="danger">×</button>
                </div>
              </div>
              
              <div className="block-params">
                {def.paramSchema.map(param => (
                  <div key={param.key} className="param-field" style={param.type === 'text' ? {display: 'block'} : {}}>
                    <label style={param.type === 'text' ? {display: 'block', marginBottom: '5px'} : {}}>{param.label}:</label>
                    {param.type === 'complex' ? (
                      <div className="complex-input">
                        <input
                          type="number"
                          step="0.01"
                          value={(block.params[param.key] as Complex).re}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            const old = block.params[param.key] as Complex;
                            updateBlock(index, {
                              ...block.params,
                              [param.key]: new Complex(isNaN(val) ? 0 : val, old.im)
                            });
                          }}
                        />
                        <span> + i </span>
                        <input
                          type="number"
                          step="0.01"
                          value={(block.params[param.key] as Complex).im}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            const old = block.params[param.key] as Complex;
                            updateBlock(index, {
                              ...block.params,
                              [param.key]: new Complex(old.re, isNaN(val) ? 0 : val)
                            });
                          }}
                        />
                      </div>
                    ) : param.type === 'text' ? (
                      <textarea
                        value={block.params[param.key] as string}
                        onChange={(e) => {
                          updateBlock(index, {
                            ...block.params,
                            [param.key]: e.target.value
                          });
                        }}
                        style={{width: '100%', minHeight: '60px', fontFamily: 'monospace', fontSize: '0.9rem'}}
                        placeholder="return z.square().add(z0);"
                      />
                    ) : (
                      <input
                        type="number"
                        step="0.1"
                        value={block.params[param.key] as number}
                        onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            updateBlock(index, {
                              ...block.params,
                              [param.key]: isNaN(val) ? 0 : val
                            });
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="add-block-section">
        <h3>Add Block</h3>
        <div className="block-buttons">
          {Object.values(BLOCKS).map(def => (
            <button key={def.type} onClick={() => addBlock(def.type)}>
              {def.label}
            </button>
          ))}
        </div>
      </div>
      
      <div className="instructions-section" style={{marginTop: '30px', borderTop: '1px solid #ddd', paddingTop: '10px'}}>
        <h3>How it works</h3>
        <ul style={{fontSize: '0.9rem', paddingLeft: '20px', color: '#444'}}>
          <li><strong>Left Panel:</strong> Compose the function used to iterate points.</li>
          <li><strong>Top Right:</strong> Click anywhere to see the trajectory of a single point z<sub>0</sub>. Numbered dots are full iterations, small dots are intermediate steps.</li>
          <li><strong>Bottom Right:</strong> Shows the set of points that do not escape to infinity (black).</li>
        </ul>
      </div>
    </div>
  );
};
