import React, { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';

interface GridConfig {
  gridSize: number;
  lineColor: number;
  backgroundColor: number;
  visibilityMultiplier: number;
}

const DEFAULT_CONFIG: GridConfig = {
  gridSize: 20,
  lineColor: 0xcccccc,
  backgroundColor: 0xffffff,
  visibilityMultiplier: 1.5,
};

const FeatureHome: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const gridGroupRef = useRef<THREE.Group | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  
  // Transform state
  const transformRef = useRef({
    scale: 1,
    panX: 0,
    panY: 0,
  });

  // Calculate visible bounds based on current viewport and transform
  const calculateVisibleBounds = useCallback((config: GridConfig) => {
    const { scale, panX, panY } = transformRef.current;
    const { gridSize, visibilityMultiplier } = config;
    
    const visibleWidth = (window.innerWidth / scale) * visibilityMultiplier;
    const visibleHeight = (window.innerHeight / scale) * visibilityMultiplier;

    return {
      startX: Math.floor((panX - visibleWidth / 2) / gridSize) * gridSize,
      endX: Math.ceil((panX + visibleWidth / 2) / gridSize) * gridSize,
      startY: Math.floor((panY - visibleHeight / 2) / gridSize) * gridSize,
      endY: Math.ceil((panY + visibleHeight / 2) / gridSize) * gridSize,
    };
  }, []);

  // Create grid lines efficiently
  const createGrid = useCallback((config: GridConfig) => {
    if (!sceneRef.current) return;

    const { gridSize, lineColor } = config;
    const bounds = calculateVisibleBounds(config);
    const { startX, endX, startY, endY } = bounds;

    // Remove old grid
    if (gridGroupRef.current) {
      sceneRef.current.remove(gridGroupRef.current);
      gridGroupRef.current.traverse((child) => {
        if (child instanceof THREE.Line) {
          child.geometry.dispose();
        }
      });
    }

    // Create new grid group
    const gridGroup = new THREE.Group();
    const material = new THREE.LineBasicMaterial({ color: lineColor });

    // Vertical lines
    for (let x = startX; x <= endX; x += gridSize) {
      const geometry = new THREE.BufferGeometry();
      const vertices = new Float32Array([x, startY, 0, x, endY, 0]);
      geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      gridGroup.add(new THREE.Line(geometry, material));
    }

    // Horizontal lines
    for (let y = startY; y <= endY; y += gridSize) {
      const geometry = new THREE.BufferGeometry();
      const vertices = new Float32Array([startX, y, 0, endX, y, 0]);
      geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      gridGroup.add(new THREE.Line(geometry, material));
    }

    gridGroupRef.current = gridGroup;
    sceneRef.current.add(gridGroup);
  }, [calculateVisibleBounds]);

  // Render scene
  const renderScene = useCallback(() => {
    if (!sceneRef.current || !cameraRef.current || !rendererRef.current) return;
    
    rendererRef.current.render(sceneRef.current, cameraRef.current);
  }, []);

  // Initialize Three.js scene
  const initializeScene = useCallback(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(DEFAULT_CONFIG.backgroundColor);
    sceneRef.current = scene;

    // Camera setup
    const aspect = window.innerWidth / window.innerHeight;
    const camera = new THREE.OrthographicCamera(
      -window.innerWidth / 2,
      window.innerWidth / 2,
      window.innerHeight / 2,
      -window.innerHeight / 2,
      0.1,
      1000
    );
    camera.position.set(0, 0, 100);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap at 2x for performance
    rendererRef.current = renderer;

    containerRef.current.appendChild(renderer.domElement);

    // Initial render
    createGrid(DEFAULT_CONFIG);
    renderScene();
  }, [createGrid, renderScene]);

  // Handle window resize
  const handleResize = useCallback(() => {
    if (!cameraRef.current || !rendererRef.current) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    // Update camera
    cameraRef.current.left = -width / 2;
    cameraRef.current.right = width / 2;
    cameraRef.current.top = height / 2;
    cameraRef.current.bottom = -height / 2;
    cameraRef.current.updateProjectionMatrix();

    // Update renderer
    rendererRef.current.setSize(width, height);

    // Recreate grid and render
    createGrid(DEFAULT_CONFIG);
    renderScene();
  }, [createGrid, renderScene]);

  // Cleanup function
  const cleanup = useCallback(() => {
    // Cancel animation frame
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    // Dispose grid
    if (gridGroupRef.current) {
      gridGroupRef.current.traverse((child) => {
        if (child instanceof THREE.Line) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    }

    // Dispose renderer
    if (rendererRef.current) {
      rendererRef.current.dispose();
      rendererRef.current.forceContextLoss();
    }

    // Remove DOM element
    if (containerRef.current && rendererRef.current) {
      containerRef.current.removeChild(rendererRef.current.domElement);
    }

    // Clear refs
    sceneRef.current = null;
    cameraRef.current = null;
    rendererRef.current = null;
    gridGroupRef.current = null;
  }, []);

  useEffect(() => {
    initializeScene();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cleanup();
    };
  }, [initializeScene, handleResize, cleanup]);

  return <div ref={containerRef} className="w-full h-full" />;
};

export default FeatureHome;