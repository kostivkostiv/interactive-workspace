# Interactive Workspace

A React + TypeScript implementation of an interactive workspace with draggable and resizable blocks.

## Features


### 🎨 UI/UX Features
- Beautiful gradient backgrounds for each block
- Grid background for visual guidance
- Responsive design
- Smooth animations and transitions
- Block information display (size, position, z-index)
- Different colors for easy block identification

## Setup Instructions

1. **Prerequisites**
   ```bash
   # Make sure you have Node.js and npm/yarn installed
   node --version  # Should be 14+
   npm --version   # or yarn --version
   ```

2. **Install and Run**
   ```bash
   npm install  # Install dependencies
   npm start    # Start development server
   ```

3. **Open in Browser**
   - Navigate to `http://localhost:3000`
   - You should see 5 colorful blocks ready for interaction!

## How to Use

### Basic Interactions
1. **Move Blocks**: Click and drag any block to move it around
2. **Resize Blocks**: Drag the small white squares on block edges/corners
3. **Bring to Front**: Click on any block to bring it to the front layer
4. **Delete Block**: Click the "×" button on any block header
5. **Reset Workspace**: Click "Reset Workspace" button to restore everything

### Advanced Features
- **Grid Snapping**: All movements and resizing snap to 10px increments
- **Minimum Sizes**: Blocks can't be resized smaller than 100px width, 50px height
- **Persistent State**: Your layout automatically saves and loads on page refresh
- **Visual Feedback**: Blocks show hover effects and dragging states

## Technical Implementation Details

### Persistence
- Automatically saves to `localStorage` on every change
- Loads saved state on component mount
- Handles JSON parsing errors gracefully

### Performance
- Uses efficient event handlers with proper cleanup
- Minimal re-renders through careful state management
- Optimized resize handles with event delegation

### Browser Compatibility
- Works in all modern browsers (Chrome, Firefox, Safari, Edge)
- Responsive design adapts to different screen sizes
- Uses standard CSS and React patterns


## Example Use Cases

Perfect for:
- Dashboard layout tools
- Widget positioning systems
- Visual layout editors
- Mockup tools
- Interactive presentations
- Design systems


## Example Use Cases

Perfect for:
- Dashboard layout tools
- Widget positioning systems
- Visual layout editors
- Mockup tools
- Interactive presentations
- Design systems

Enjoy building with the Interactive Workspace! 🎨✨