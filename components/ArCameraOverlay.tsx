"use client";

import React, { useEffect, useRef, useState } from "react";
import { Dish } from "@/lib/dishes";
import {
  CameraOff,
  Flame,
  Hand,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "./ui/button";

interface ArCameraOverlayProps {
  isOpen: boolean;
  dish: Dish | null;
  onClose: () => void;
  onShowMarker?: () => void;
  onOrderDish?: () => void;
}

export function ArCameraOverlay({
  isOpen,
  dish,
  onClose,
  onOrderDish,
}: ArCameraOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [aframeLoaded, setAframeLoaded] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Interactive 3D placement state (drag X/Y + zoom scale)
  const [dishPos, setDishPos] = useState({ x: 0, y: -0.22 });
  const [dishScale, setDishScale] = useState(1.05);
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const dragRef = useRef<{ dragging: boolean; startX: number; startY: number; origX: number; origY: number }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: -0.22,
  });

  // Start full-screen webcam stream
  useEffect(() => {
    if (!isOpen) return;
    let stream: MediaStream | null = null;
    setCameraError(null);
    setDishPos({ x: 0, y: -0.22 });
    setDishScale(1.05);
    setIsAutoRotating(true);

    if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        })
        .then((mediaStream) => {
          stream = mediaStream;
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
            videoRef.current.play().catch(() => {});
          }
        })
        .catch(() => {
          setCameraError(
            "Camera access blocked or no webcam detected. Allow camera permission in your browser bar."
          );
        });
    } else {
      setCameraError("Camera API unavailable in this browser.");
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isOpen]);

  // Load A-Frame only (no AR.js / no Hiro marker)
  useEffect(() => {
    if (!isOpen || !dish) return;
    let isMounted = true;

    const existing = document.querySelector('script[src="https://aframe.io/releases/1.4.2/aframe.min.js"]');
    if (existing) {
      setAframeLoaded(true);
    } else {
      const s = document.createElement("script");
      s.src = "https://aframe.io/releases/1.4.2/aframe.min.js";
      s.async = false;
      s.onload = () => {
        if (isMounted) setAframeLoaded(true);
      };
      document.head.appendChild(s);
    }

    return () => {
      isMounted = false;
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
      document.querySelectorAll(".a-canvas, a-scene").forEach((el) => el.remove());
    };
  }, [isOpen, dish]);

  // Build realistic 3D scene with contact shadow + AR surface ring
  useEffect(() => {
    if (!isOpen || !dish || !aframeLoaded || !containerRef.current) return;

    containerRef.current.innerHTML = `
      <a-scene
        embedded
        background="transparent: true"
        vr-mode-ui="enabled: false"
        renderer="alpha: true; logarithmicDepthBuffer: true; colorManagement: true; antialias: true;"
        style="position: fixed; inset: 0; width: 100vw; height: 100vh; z-index: 4990; pointer-events: none;"
      >
        <!-- Studio-grade 3-Point Warm Lighting for Realistic Food Presentation -->
        <a-light type="ambient" color="#fff8ee" intensity="2.4"></a-light>
        <a-light type="directional" color="#ffffff" intensity="2.2" position="2 5 3"></a-light>
        <a-light type="directional" color="#ffdca8" intensity="1.4" position="-3 4 2"></a-light>
        <a-light type="directional" color="#ffffff" intensity="1.1" position="0 2 -4"></a-light>

        <a-entity
          id="arDishWrapper"
          position="${dishPos.x} ${dishPos.y} -2.4"
          scale="${dishScale} ${dishScale} ${dishScale}"
          rotation="24 0 0"
          animation="property: rotation; to: 24 360 0; loop: true; dur: 18000; easing: linear"
        >
          <!-- Realistic Soft Table Contact Shadow -->
          <a-circle
            radius="0.46"
            rotation="-90 0 0"
            position="0 -0.01 0"
            material="color: #000000; opacity: 0.42; transparent: true; shader: flat;"
          ></a-circle>

          <!-- Subtle Smart AR Surface Anchor Ring -->
          <a-ring
            radius-inner="0.48"
            radius-outer="0.505"
            rotation="-90 0 0"
            position="0 -0.008 0"
            material="color: #f59e0b; opacity: 0.55; transparent: true; shader: flat;"
          ></a-ring>

          <!-- Normalized 3D Dish Model -->
          <a-entity id="arDishEntity" gltf-model="${dish.model}"></a-entity>
        </a-entity>

        <a-entity camera></a-entity>
      </a-scene>
    `;

    setTimeout(() => {
      const entity = document.getElementById("arDishEntity") as any;
      if (entity) {
        entity.addEventListener("model-loaded", () => {
          const mesh = entity.getObject3D("mesh");
          const THREE = (window as any).THREE;
          if (mesh && THREE) {
            const box = new THREE.Box3().setFromObject(mesh);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);

            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const targetSize = 0.85;
            const normScale = targetSize / maxDim;

            mesh.scale.setScalar(normScale);
            mesh.position.set(
              -center.x * normScale,
              -box.min.y * normScale,
              -center.z * normScale
            );

            mesh.traverse((node: any) => {
              if (node.isMesh && node.material) {
                const mats = Array.isArray(node.material) ? node.material : [node.material];
                mats.forEach((m: any) => {
                  m.roughness = 0.48;
                  m.metalness = 0.05;
                  m.needsUpdate = true;
                });
              }
            });
          }
        });
      }
      window.dispatchEvent(new Event("resize"));
    }, 150);
  }, [isOpen, dish, aframeLoaded]);

  // Sync live drag position, scale, and rotation state
  useEffect(() => {
    const wrapper = document.getElementById("arDishWrapper");
    if (wrapper) {
      wrapper.setAttribute("position", `${dishPos.x} ${dishPos.y} -2.4`);
      wrapper.setAttribute("scale", `${dishScale} ${dishScale} ${dishScale}`);
      if (isAutoRotating) {
        wrapper.setAttribute("animation", "property: rotation; to: 24 360 0; loop: true; dur: 18000; easing: linear");
      } else {
        wrapper.removeAttribute("animation");
      }
    }
  }, [dishPos, dishScale, isAutoRotating]);

  // Pointer drag handlers to move the dish smoothly onto any spot on the table
  const handlePointerDown = (e: React.PointerEvent) => {
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: dishPos.x,
      origY: dishPos.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.dragging) return;
    const dx = (e.clientX - dragRef.current.startX) / 380;
    const dy = -(e.clientY - dragRef.current.startY) / 380;
    setDishPos({
      x: Math.max(-1.4, Math.min(1.4, +(dragRef.current.origX + dx).toFixed(3))),
      y: Math.max(-0.9, Math.min(0.8, +(dragRef.current.origY + dy).toFixed(3))),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setDishScale((s) => Math.max(0.45, Math.min(2.2, +(s + delta).toFixed(2))));
  };

  if (!isOpen || !dish) return null;

  return (
    <div
      className="fixed inset-0 z-[4980] bg-black select-none touch-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
    >
      {/* Live Camera Feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="fixed inset-0 w-full h-full object-cover z-[4985] pointer-events-none"
      />

      {/* 3D Dish + Shadow Overlay */}
      <div ref={containerRef} className="fixed inset-0 z-[4990] pointer-events-none" />

      {/* Top Smart Dish HUD Card */}
      <div className="fixed top-4 left-4 right-4 z-[5000] flex items-center justify-between pointer-events-none">
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/15 bg-zinc-950/80 px-4 py-2.5 backdrop-blur-xl shadow-xl"
        >
          <div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Smart Table AR
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-extrabold text-white">{dish.name}</h2>
          </div>
          <div className="h-8 w-px bg-zinc-800" />
          <div className="text-right">
            <span className="text-sm font-mono font-extrabold text-amber-400 block">
              {dish.price}
            </span>
            {dish.calories && (
              <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                <Flame className="h-3 w-3 text-orange-400" /> {dish.calories}
              </span>
            )}
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onClose}
          className="pointer-events-auto rounded-xl border-white/15 bg-zinc-950/80 text-white hover:bg-zinc-900 backdrop-blur-xl gap-1.5"
        >
          <X className="h-4 w-4" />
          Exit AR
        </Button>
      </div>

      {/* Bottom Interactive Table Controls */}
      <div className="fixed inset-x-0 bottom-0 z-[5000] p-4 sm:p-6 flex flex-col items-center pointer-events-none">
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-auto max-w-md w-full rounded-2xl border border-white/15 bg-zinc-950/88 p-4 shadow-2xl backdrop-blur-xl text-center"
        >
          {cameraError ? (
            <div className="flex items-center justify-center gap-2 text-rose-400 mb-2 text-xs">
              <CameraOff className="h-4 w-4 shrink-0" />
              <span>{cameraError}</span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-300 mb-3">
              <Hand className="h-3.5 w-3.5 text-amber-400" />
              <span>Drag anywhere to position on table ? Scroll or tap to resize</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDishScale((s) => Math.max(0.45, +(s - 0.12).toFixed(2)))}
              className="h-8 px-2.5 text-xs bg-zinc-900 border border-zinc-700 hover:bg-zinc-800"
            >
              <Minus className="h-3.5 w-3.5 mr-1" /> Smaller
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDishScale((s) => Math.min(2.2, +(s + 0.12).toFixed(2)))}
              className="h-8 px-2.5 text-xs bg-zinc-900 border border-zinc-700 hover:bg-zinc-800"
            >
              <Plus className="h-3.5 w-3.5 mr-1" /> Larger
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsAutoRotating((r) => !r)}
              className="h-8 px-2.5 text-xs bg-zinc-900 border border-zinc-700 hover:bg-zinc-800"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" /> {isAutoRotating ? "Pause Spin" : "Spin"}
            </Button>

            {onOrderDish && (
              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  onClose();
                  onOrderDish();
                }}
                className="h-8 px-3 text-xs bg-amber-500 text-zinc-950 hover:bg-amber-400 font-bold gap-1.5"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Order Now
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
