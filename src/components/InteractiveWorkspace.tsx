import React, { useState, useEffect, useRef } from 'react';
import './InteractiveWorkspace.css';

interface Block {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  visible: boolean;
}

interface DragState {
  isDragging: boolean;
  dragOffset: { x: number; y: number };
  draggedBlockId: number | null;
}

interface ResizeState {
  isResizing: boolean;
  resizeHandle: string | null;
  resizedBlockId: number | null;
  startMousePos: { x: number; y: number };
  startBlockSize: { width: number; height: number };
  startBlockPos: { x: number; y: number };
}

const GRID_SIZE = 10;
const INITIAL_BLOCKS: Block[] = [
  { id: 1, x: 20, y: 20, width: 300, height: 100, zIndex: 1, visible: true },
  { id: 2, x: 340, y: 20, width: 300, height: 100, zIndex: 2, visible: true },
  { id: 3, x: 20, y: 140, width: 300, height: 100, zIndex: 3, visible: true },
  { id: 4, x: 340, y: 140, width: 300, height: 100, zIndex: 4, visible: true },
  { id: 5, x: 180, y: 260, width: 300, height: 100, zIndex: 5, visible: true },
];

const InteractiveWorkspace: React.FC = () => {
  const [blocks, setBlocks] = useState<Block[]>(INITIAL_BLOCKS);
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    dragOffset: { x: 0, y: 0 },
    draggedBlockId: null,
  });
  const [resizeState, setResizeState] = useState<ResizeState>({
    isResizing: false,
    resizeHandle: null,
    resizedBlockId: null,
    startMousePos: { x: 0, y: 0 },
    startBlockSize: { width: 0, height: 0 },
    startBlockPos: { x: 0, y: 0 },
  });
  const [maxZIndex, setMaxZIndex] = useState(5);
  const workspaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedState = localStorage.getItem('workspaceBlocks');
    if (savedState) {
      try {
        const parsedBlocks = JSON.parse(savedState);
        setBlocks(parsedBlocks);
        const maxZ = Math.max(...parsedBlocks.map((block: Block) => block.zIndex));
        setMaxZIndex(maxZ);
      } catch (error) {
        console.error('Error parsing saved state:', error);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('workspaceBlocks', JSON.stringify(blocks));
  }, [blocks]);

  const snapToGrid = (value: number): number => {
    return Math.round(value / GRID_SIZE) * GRID_SIZE;
  };

  const bringToFront = (blockId: number) => {
    const newMaxZIndex = maxZIndex + 1;
    setMaxZIndex(newMaxZIndex);
    setBlocks(prevBlocks =>
      prevBlocks.map(block =>
        block.id === blockId ? { ...block, zIndex: newMaxZIndex } : block
      )
    );
  };

  const deleteBlock = (blockId: number) => {
    setBlocks(prevBlocks =>
      prevBlocks.map(block =>
        block.id === blockId ? { ...block, visible: false } : block
      )
    );
  };


  const resetBlocks = () => {
    setBlocks(INITIAL_BLOCKS);
    setMaxZIndex(5);
  };

  const handleMouseDown = (e: React.MouseEvent, blockId: number) => {
    const target = e.target as HTMLElement;
       if (target.classList.contains('resize-handle') || target.classList.contains('delete-button')) {
       return;
       }

    const block = blocks.find(b => b.id === blockId);
    if (!block) return;

    const blockElement = e.currentTarget as HTMLElement;
    const rect = blockElement.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;

    setDragState({
      isDragging: true,
      dragOffset: { x: offsetX, y: offsetY },
      draggedBlockId: blockId,
    });

    bringToFront(blockId);
  };

  const handleResizeMouseDown = (e: React.MouseEvent, blockId: number, handle: string) => {
    e.stopPropagation();
    
    const block = blocks.find(b => b.id === blockId);
    if (!block) return;

    setResizeState({
      isResizing: true,
      resizeHandle: handle,
      resizedBlockId: blockId,
      startMousePos: { x: e.clientX, y: e.clientY },
      startBlockSize: { width: block.width, height: block.height },
      startBlockPos: { x: block.x, y: block.y },
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (dragState.isDragging && dragState.draggedBlockId && workspaceRef.current) {
        const workspaceRect = workspaceRef.current.getBoundingClientRect();
        const newX = snapToGrid(e.clientX - workspaceRect.left - dragState.dragOffset.x);
        const newY = snapToGrid(e.clientY - workspaceRect.top - dragState.dragOffset.y);

        setBlocks(prevBlocks =>
          prevBlocks.map(block =>
            block.id === dragState.draggedBlockId
              ? { ...block, x: Math.max(0, newX), y: Math.max(0, newY) }
              : block
          )
        );
      }

      if (resizeState.isResizing && resizeState.resizedBlockId) {
        const deltaX = e.clientX - resizeState.startMousePos.x;
        const deltaY = e.clientY - resizeState.startMousePos.y;

        setBlocks(prevBlocks =>
          prevBlocks.map(block => {
            if (block.id === resizeState.resizedBlockId) {
              let newWidth = block.width;
              let newHeight = block.height;
              let newX = block.x;
              let newY = block.y;

              switch (resizeState.resizeHandle) {
                case 'se': 
                  newWidth = snapToGrid(Math.max(100, resizeState.startBlockSize.width + deltaX));
                  newHeight = snapToGrid(Math.max(50, resizeState.startBlockSize.height + deltaY));
                  break;
                case 'sw': 
                  newWidth = snapToGrid(Math.max(100, resizeState.startBlockSize.width - deltaX));
                  newHeight = snapToGrid(Math.max(50, resizeState.startBlockSize.height + deltaY));
                  newX = snapToGrid(resizeState.startBlockPos.x + (resizeState.startBlockSize.width - newWidth));
                  break;
                case 'ne': 
                  newWidth = snapToGrid(Math.max(100, resizeState.startBlockSize.width + deltaX));
                  newHeight = snapToGrid(Math.max(50, resizeState.startBlockSize.height - deltaY));
                  newY = snapToGrid(resizeState.startBlockPos.y + (resizeState.startBlockSize.height - newHeight));
                  break;
                case 'nw': 
                  newWidth = snapToGrid(Math.max(100, resizeState.startBlockSize.width - deltaX));
                  newHeight = snapToGrid(Math.max(50, resizeState.startBlockSize.height - deltaY));
                  newX = snapToGrid(resizeState.startBlockPos.x + (resizeState.startBlockSize.width - newWidth));
                  newY = snapToGrid(resizeState.startBlockPos.y + (resizeState.startBlockSize.height - newHeight));
                  break;
                case 'e': 
                  newWidth = snapToGrid(Math.max(100, resizeState.startBlockSize.width + deltaX));
                  break;
                case 'w': 
                  newWidth = snapToGrid(Math.max(100, resizeState.startBlockSize.width - deltaX));
                  newX = snapToGrid(resizeState.startBlockPos.x + (resizeState.startBlockSize.width - newWidth));
                  break;
                case 's': 
                  newHeight = snapToGrid(Math.max(50, resizeState.startBlockSize.height + deltaY));
                  break;
                case 'n': 
                  newHeight = snapToGrid(Math.max(50, resizeState.startBlockSize.height - deltaY));
                  newY = snapToGrid(resizeState.startBlockPos.y + (resizeState.startBlockSize.height - newHeight));
                  break;
              }

              return { ...block, width: newWidth, height: newHeight, x: newX, y: newY };
            }
            return block;
          })
        );
      }
    };

    const handleMouseUp = () => {
      setDragState({
        isDragging: false,
        dragOffset: { x: 0, y: 0 },
        draggedBlockId: null,
      });
      setResizeState({
        isResizing: false,
        resizeHandle: null,
        resizedBlockId: null,
        startMousePos: { x: 0, y: 0 },
        startBlockSize: { width: 0, height: 0 },
        startBlockPos: { x: 0, y: 0 },
      });
    };

    if (dragState.isDragging || resizeState.isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, resizeState]);

  const renderResizeHandles = (blockId: number) => {
    const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
    
    return handles.map(handle => (
      <div
        key={handle}
        className={`resize-handle resize-handle-${handle}`}
        onMouseDown={(e) => handleResizeMouseDown(e, blockId, handle)}
      />
    ));
  };

  return (
    <div className="interactive-workspace">
      <div className="controls">
        <button onClick={resetBlocks} className="reset-button">
          Reset Workspace
        </button>
        <div className="info">
          Visible blocks: {blocks.filter(b => b.visible).length}/5
        </div>
      </div>
      
      <div 
        ref={workspaceRef}
        className="workspace"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
          `,
          backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
        }}
      >
        {blocks
          .filter(block => block.visible)
          .map(block => (
            <div
              key={block.id}
              className={`block ${dragState.draggedBlockId === block.id ? 'dragging' : ''}`}
              style={{
                left: block.x,
                top: block.y,
                width: block.width,
                height: block.height,
                zIndex: block.zIndex,
                cursor: dragState.isDragging ? 'grabbing' : 'grab',
              }}
              onMouseDown={(e) => handleMouseDown(e, block.id)}
            >
              <div className="block-header">
                <span className="block-number">Block {block.id}</span>
                <button
                  className="delete-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteBlock(block.id);
                  }}
                  title="Delete block"
                >
                  ×
                </button>
              </div>
              <div className="block-info">
                <div>Size: {block.width}×{block.height}</div>
                <div>Pos: ({block.x}, {block.y})</div>
              </div>
              {renderResizeHandles(block.id)}
            </div>
          ))}
      </div>
    </div>
  );
};

export default InteractiveWorkspace;