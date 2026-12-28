"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  resolveColor,
  resolveEdition,
  resolveFinish,
  type BookColorOption,
  type BookEditionPreset,
  type BookViewerState,
} from "./book-config";

interface BookScene3DProps {
  config: BookViewerState;
  resetSignal: number;
  onWebGLError: () => void;
}

function drawCoverTexture(
  edition: BookEditionPreset,
  color: BookColorOption
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Rich gradient cover
    const grad = ctx.createLinearGradient(0, 0, 512, 768);
    grad.addColorStop(0, color.hex);
    grad.addColorStop(1, "#0f172a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 768);

    // Subtle geometric border frame
    ctx.strokeStyle = color.accentHex;
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.55;
    ctx.strokeRect(36, 40, 440, 688);
    ctx.globalAlpha = 1;

    // Accent bar & year
    ctx.fillStyle = color.accentHex;
    ctx.fillRect(72, 112, 84, 8);
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.fillText(`BOOKSHELF EDITION · ${edition.year}`, 72, 92);

    // Title
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 60px system-ui, sans-serif";
    const words = edition.title.split(" ");
    let y = 240;
    for (const word of words) {
      ctx.fillText(word, 72, y);
      y += 68;
    }

    // Subtitle
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "400 26px system-ui, sans-serif";
    ctx.fillText(edition.subtitle, 72, y + 26, 368);

    // Decorative minimal book emblem
    ctx.strokeStyle = color.accentHex;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 515, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = color.accentHex;
    ctx.globalAlpha = 0.2;
    ctx.fill();
    ctx.globalAlpha = 1;

    // Author
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 26px system-ui, sans-serif";
    ctx.fillText(edition.author.toUpperCase(), 72, 668, 368);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function drawInnerPageTexture(edition: BookEditionPreset): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#faf8f2";
    ctx.fillRect(0, 0, 512, 768);

    ctx.fillStyle = "#334155";
    ctx.font = "700 44px system-ui, sans-serif";
    ctx.fillText(edition.title, 64, 210, 384);

    ctx.fillStyle = "#64748b";
    ctx.font = "400 22px system-ui, sans-serif";
    ctx.fillText(edition.subtitle, 64, 260, 384);

    ctx.fillStyle = "#cbd5e1";
    for (let line = 0; line < 8; line += 1) {
      const width = line % 3 === 2 ? 260 : 372;
      ctx.fillRect(64, 340 + line * 28, width, 10);
    }

    ctx.fillStyle = "#475569";
    ctx.font = "600 20px system-ui, sans-serif";
    ctx.fillText(`By ${edition.author}`, 64, 650);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Lightweight procedural 3D Book Viewer built with raw Three.js.
 * - Zero external GLB download (0 KB model payload)
 * - DPR capped at 2 for mobile thermals
 * - Full geometry/material/texture disposal on unmount
 */
export function BookScene3D({
  config,
  resetSignal,
  onWebGLError,
}: BookScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const configRef = useRef(config);
  configRef.current = config;

  const sceneRefs = useRef<{
    coverMaterial?: THREE.MeshStandardMaterial;
    frontCoverFaceMat?: THREE.MeshStandardMaterial;
    innerPageMat?: THREE.MeshStandardMaterial;
    coverTexture?: THREE.CanvasTexture;
    innerTexture?: THREE.CanvasTexture;
    wireframeMaterials?: THREE.MeshStandardMaterial[];
    controls?: OrbitControls;
    camera?: THREE.PerspectiveCamera;
    frontPivot?: THREE.Group;
  }>({});

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      onWebGLError();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(2.9, 1.8, 4.9);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.6;
    controls.maxDistance = 9;
    controls.enablePan = false;
    controls.autoRotate = configRef.current.autoRotate;
    controls.autoRotateSpeed = 1.3;

    // Three-point studio lighting
    const hemiLight = new THREE.HemisphereLight("#eef2ff", "#cbd5e1", 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#ffffff", 1.9);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#a5b4fc", 0.75);
    rimLight.position.set(-4, 2.5, -3);
    scene.add(rimLight);

    // Ground shadow catcher
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.ShadowMaterial({ opacity: 0.16 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.65;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Procedural hardcover book dimensions
    const bookWidth = 2.05;
    const bookHeight = 2.95;
    const pageDepth = 0.36;
    const coverThickness = 0.06;

    const initialEdition = resolveEdition(configRef.current.editionId);
    const initialColor = resolveColor(configRef.current.colorId);
    const initialFinish = resolveFinish(configRef.current.finishId);

    const coverTexture = drawCoverTexture(initialEdition, initialColor);
    const innerTexture = drawInnerPageTexture(initialEdition);

    const coverMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialColor.hex),
      roughness: initialFinish.roughness,
      metalness: initialFinish.metalness,
      wireframe: configRef.current.wireframe,
    });

    const frontCoverFaceMat = new THREE.MeshStandardMaterial({
      map: coverTexture,
      roughness: initialFinish.roughness,
      metalness: initialFinish.metalness,
      wireframe: configRef.current.wireframe,
    });

    const pagesMaterial = new THREE.MeshStandardMaterial({
      color: "#f5f1e6",
      roughness: 0.92,
      metalness: 0.0,
      wireframe: configRef.current.wireframe,
    });

    const innerPageMat = new THREE.MeshStandardMaterial({
      map: innerTexture,
      roughness: 0.9,
      metalness: 0.0,
      wireframe: configRef.current.wireframe,
    });

    const ribbonMaterial = new THREE.MeshStandardMaterial({
      color: "#dc2626",
      roughness: 0.65,
      metalness: 0.05,
      wireframe: configRef.current.wireframe,
    });

    const bookGroup = new THREE.Group();
    scene.add(bookGroup);

    // Back cover
    const backCover = new THREE.Mesh(
      new THREE.BoxGeometry(bookWidth, bookHeight, coverThickness),
      coverMaterial
    );
    backCover.position.set(0, 0, -pageDepth / 2 - coverThickness / 2);
    backCover.castShadow = true;
    backCover.receiveShadow = true;
    bookGroup.add(backCover);

    // Spine
    const spine = new THREE.Mesh(
      new THREE.BoxGeometry(coverThickness, bookHeight, pageDepth + coverThickness * 2),
      coverMaterial
    );
    spine.position.set(-bookWidth / 2 - coverThickness / 2, 0, 0);
    spine.castShadow = true;
    bookGroup.add(spine);

    // Pages block with printed front page
    const pagesBlock = new THREE.Mesh(
      new THREE.BoxGeometry(bookWidth - 0.08, bookHeight - 0.1, pageDepth),
      [
        pagesMaterial,
        pagesMaterial,
        pagesMaterial,
        pagesMaterial,
        innerPageMat,
        pagesMaterial,
      ]
    );
    pagesBlock.position.set(-0.02, 0, 0);
    pagesBlock.castShadow = true;
    pagesBlock.receiveShadow = true;
    bookGroup.add(pagesBlock);

    // Ribbon bookmark peeking out the bottom
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.55, 0.015),
      ribbonMaterial
    );
    ribbon.position.set(0.25, -bookHeight / 2 - 0.2, 0.02);
    ribbon.rotation.z = 0.08;
    ribbon.castShadow = true;
    bookGroup.add(ribbon);

    // Hinged front cover pivoted on the left spine edge
    const frontPivot = new THREE.Group();
    frontPivot.position.set(-bookWidth / 2, 0, pageDepth / 2 + coverThickness / 2);
    bookGroup.add(frontPivot);

    const frontCoverMesh = new THREE.Mesh(
      new THREE.BoxGeometry(bookWidth, bookHeight, coverThickness),
      [
        coverMaterial,
        coverMaterial,
        coverMaterial,
        coverMaterial,
        frontCoverFaceMat,
        coverMaterial,
      ]
    );
    frontCoverMesh.position.set(bookWidth / 2, 0, 0);
    frontCoverMesh.castShadow = true;
    frontCoverMesh.receiveShadow = true;
    frontPivot.add(frontCoverMesh);

    sceneRefs.current = {
      coverMaterial,
      frontCoverFaceMat,
      innerPageMat,
      coverTexture,
      innerTexture,
      wireframeMaterials: [
        coverMaterial,
        frontCoverFaceMat,
        pagesMaterial,
        innerPageMat,
        ribbonMaterial,
      ],
      controls,
      camera,
      frontPivot,
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width <= 0 || height <= 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    const clock = new THREE.Clock();

    function animate() {
      frameId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Gentle float
      bookGroup.position.y = Math.sin(elapsed * 1.1) * 0.06;

      // Smooth eased cover open/close hinge animation
      const targetAngle = configRef.current.isOpen ? -Math.PI * 0.72 : 0;
      frontPivot.rotation.y += (targetAngle - frontPivot.rotation.y) * 0.09;

      controls.autoRotate = configRef.current.autoRotate;
      controls.update();
      renderer.render(scene, camera);
    }

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((mat) => mat.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      sceneRefs.current.coverTexture?.dispose();
      sceneRefs.current.innerTexture?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onWebGLError]);

  // React to material, color, edition, and wireframe changes without recreating the scene
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs.coverMaterial || !refs.frontCoverFaceMat || !refs.innerPageMat) return;

    const edition = resolveEdition(config.editionId);
    const color = resolveColor(config.colorId);
    const finish = resolveFinish(config.finishId);

    refs.coverMaterial.color.set(color.hex);
    refs.coverMaterial.roughness = finish.roughness;
    refs.coverMaterial.metalness = finish.metalness;

    refs.frontCoverFaceMat.roughness = finish.roughness;
    refs.frontCoverFaceMat.metalness = finish.metalness;

    refs.coverTexture?.dispose();
    const nextCover = drawCoverTexture(edition, color);
    refs.coverTexture = nextCover;
    refs.frontCoverFaceMat.map = nextCover;
    refs.frontCoverFaceMat.needsUpdate = true;

    refs.innerTexture?.dispose();
    const nextInner = drawInnerPageTexture(edition);
    refs.innerTexture = nextInner;
    refs.innerPageMat.map = nextInner;
    refs.innerPageMat.needsUpdate = true;

    refs.wireframeMaterials?.forEach((mat) => {
      mat.wireframe = config.wireframe;
    });
  }, [config.colorId, config.editionId, config.finishId, config.wireframe]);

  // Reset camera on demand
  useEffect(() => {
    if (resetSignal === 0) return;
    const { camera, controls } = sceneRefs.current;
    if (!camera || !controls) return;
    camera.position.set(2.9, 1.8, 4.9);
    controls.target.set(0, 0, 0);
    controls.update();
  }, [resetSignal]);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D BookShelf book viewer"
      className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
    />
  );
}
