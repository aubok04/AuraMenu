"use client";

import React, { useEffect, useRef, useState } from "react";
import { Dish } from "@/lib/dishes";
import { CameraOff, Eye, QrCode, Sparkles, X } from "lucide-react";
import { Button } from "./ui/button";

interface ArCameraOverlayProps {
  isOpen: boolean;
  dish: Dish | null;
  onClose: () => void;
  onShowMarker: () => void;
}

export function ArCameraOverlay({
  isOpen,
  dish,
  onClose,
  onShowMarker,
}: ArCameraOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scriptsLoaded, setScriptsLoaded] = useState(false);
  const [markerlessDemo, setMarkerlessDemo] = useState(true);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Direct webcam feed so the live camera always renders full-screen behind the 3D dish
  useEffect(() => {
    if (!isOpen) return;
    let stream: MediaStream | null = null;
    setCameraError(null);

    if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({
          video: { facingMode: "environment" },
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

  useEffect(() => {
    if (!isOpen || !dish) return;
    let isMounted = true;

    const loadScript = (src: string): Promise<void> => {
      return new Promise((resolve) => {
        if (document.querySelector(`script[src="${src}"]`)) {
          resolve();
          return;
        }
        const s = document.createElement("script");
        s.src = src;
        s.async = false;
        s.onload = () => resolve();
        s.onerror = () => resolve();
        document.head.appendChild(s);
      });
    };

    Promise.all([
      loadScript("https://aframe.io/releases/1.4.2/aframe.min.js"),
      loadScript(
        "https://cdn.jsdelivr.net/gh/AR-js-org/AR.js@master/aframe/build/aframe-ar.js"
      ),
    ]).then(() => {
      if (isMounted) setScriptsLoaded(true);
    });

    document.documentElement.classList.add("ar-mode-active");
    document.body.classList.add("ar-mode-active");

    return () => {
      isMounted = false;
      document.documentElement.classList.remove("ar-mode-active");
      document.body.classList.remove("ar-mode-active");
      document.documentElement.removeAttribute("style");
      document.body.removeAttribute("style");

      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }

      const arElements = document.querySelectorAll("#arjs-video, .a-canvas, a-scene");
      arElements.forEach((v: any) => {
        if (v.srcObject && typeof v.srcObject.getTracks === "function") {
          v.srcObject.getTracks().forEach((track: any) => track.stop());
        }
        if (v.parentNode) v.parentNode.removeChild(v);
      });
    };
  }, [isOpen, dish]);

  useEffect(() => {
    if (!isOpen || !dish || !scriptsLoaded || !containerRef.current) return;

    const dishEntityMarkup = markerlessDemo
      ? `
        <a-entity
          id="arDishEntity"
          gltf-model="${dish.model}"
          position="0 -0.25 -2.2"
          scale="${dish.arScale || "1.8 1.8 1.8"}"
          rotation="20 0 0"
          animation="property: rotation; to: 20 360 0; loop: true; dur: 14000; easing: linear"
        ></a-entity>
      `
      : `
        <a-marker preset="hiro" id="hiroMarker">
          <a-entity
            id="arDishEntity"
            gltf-model="${dish.model}"
            position="${dish.position || "0 0.05 0"}"
            scale="${dish.arScale || "2.2 2.2 2.2"}"
            rotation="${dish.rotation || "0 0 0"}"
          ></a-entity>
        </a-marker>
      `;

    containerRef.current.innerHTML = `
      <a-scene
        embedded
        background="transparent: true"
        ${markerlessDemo ? "" : 'arjs="sourceType: webcam; debugUIEnabled: false; trackingMethod: best;"'}
        vr-mode-ui="enabled: false"
        renderer="alpha: true; logarithmicDepthBuffer: true; colorManagement: true; antialias: true;"
        style="position: fixed; inset: 0; width: 100vw; height: 100vh; z-index: 4990; pointer-events: none;"
      >
        <a-light type="ambient" color="#ffffff" intensity="4.0"></a-light>
        <a-light type="directional" color="#ffffff" intensity="2.5" position="2 6 3"></a-light>
        <a-light type="directional" color="#ffffff" intensity="2.5" position="-2 6 -3"></a-light>
        <a-light type="directional" color="#ffffff" intensity="2.0" position="0 -5 0"></a-light>
        ${dishEntityMarkup}
        <a-entity camera></a-entity>
      </a-scene>
    `;

    setTimeout(() => {
      const entity = document.getElementById("arDishEntity");
      if (entity) {
        entity.addEventListener("model-loaded", () => {
          const mesh = (entity as any).getObject3D("mesh");
          if (mesh) {
            mesh.traverse((node: any) => {
              if (node.isMesh && node.material) {
                if (Array.isArray(node.material)) {
                  node.material.forEach((m: any) => {
                    m.roughness = 0.6;
                    m.metalness = 0.0;
                    m.needsUpdate = true;
                  });
                } else {
                  node.material.roughness = 0.6;
                  node.material.metalness = 0.0;
                  node.material.needsUpdate = true;
                }
              }
            });
          }
        });
      }
      window.dispatchEvent(new Event("resize"));
    }, 200);
  }, [isOpen, dish, scriptsLoaded, markerlessDemo]);

  if (!isOpen || !dish) return null;

  return (
    <div className="fixed inset-0 z-[4980] bg-black">
      {/* Live Webcam Feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="fixed inset-0 w-full h-full object-cover z-[4985]"
      />

      {/* Transparent 3D A-Frame Overlay */}
      <div ref={containerRef} className="fixed inset-0 z-[4990] pointer-events-none" />

      {/* Bottom Controls */}
      <div className="fixed inset-0 z-[5000] p-4 sm:p-6 flex flex-col justify-end pointer-events-none">
        <div className="pointer-events-auto max-w-lg mx-auto w-full mb-4 z-[5001] relative">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/90 p-5 shadow-2xl backdrop-blur-xl text-center flex flex-col items-center pointer-events-auto">
            {cameraError ? (
              <div className="flex items-center justify-center gap-2 text-rose-400 mb-2 text-xs">
                <CameraOff className="h-4 w-4 shrink-0" />
                <span>{cameraError}</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-amber-300 mb-1">
                <Sparkles className="h-4 w-4" />
                <h3 className="font-semibold text-base text-white">
                  {markerlessDemo ? "Table AR Preview Active" : "Point camera at Hiro Marker"}
                </h3>
              </div>
            )}

            <p className="text-xs text-zinc-400 mb-4 max-w-sm">
              {markerlessDemo
                ? `Projecting ${dish.name} directly onto your live camera feed.`
                : `Scan the Hiro marker on your dining table to anchor ${dish.name} in 3D.`}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 pointer-events-auto">
              <Button
                variant="default"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setMarkerlessDemo((prev) => !prev);
                }}
                className="gap-1.5 text-xs bg-amber-500 text-zinc-950 hover:bg-amber-400 font-semibold cursor-pointer pointer-events-auto relative z-[5002]"
              >
                <Eye className="h-3.5 w-3.5" />
                {markerlessDemo ? "Use Hiro Marker" : "Place on Table (No Marker)"}
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onShowMarker();
                }}
                className="gap-1.5 text-xs border-zinc-700 bg-zinc-900 hover:bg-zinc-800 cursor-pointer pointer-events-auto relative z-[5002]"
              >
                <QrCode className="h-3.5 w-3.5 text-zinc-300" />
                Hiro Marker
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className="gap-1.5 text-xs border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-900 hover:text-white cursor-pointer pointer-events-auto relative z-[5002]"
              >
                <X className="h-3.5 w-3.5 text-zinc-400" />
                Close AR
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
