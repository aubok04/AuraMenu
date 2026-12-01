"use client";

import React, { useEffect, useRef, useState } from "react";
import { Dish } from "@/lib/dishes";
import {
  Camera,
  CameraOff,
  Flame,
  Hand,
  Minus,
  Plus,
  RefreshCw,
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
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceIndex, setDeviceIndex] = useState(0);

  const [offset, setOffset] = useState({ x: 0, y: 20 });
  const [scale, setScale] = useState(1.0);
  const [autoRotate, setAutoRotate] = useState(true);

  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 20,
  });

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    setCameraError(null);
    setCameraReady(false);
    setOffset({ x: 0, y: 20 });
    setScale(1.0);
    setAutoRotate(true);

    async function initCamera() {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setCameraError("Camera API unavailable in this browser.");
        return;
      }

      try {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }

        // Request initial stream to unlock device labels
        const initialStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });

        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = allDevices.filter((d) => d.kind === "videoinput");
        if (!cancelled) setDevices(videoInputs);

        // Prefer real RGB webcam over Windows Hello IR or virtual cameras
        let chosenStream = initialStream;
        if (videoInputs.length > 1) {
          const preferredIdx =
            deviceIndex > 0
              ? deviceIndex % videoInputs.length
              : videoInputs.findIndex(
                  (d) =>
                    !/ir|infrared|virtual|obs/i.test(d.label) &&
                    /webcam|hd|integrated|usb|camera/i.test(d.label)
                );

          const targetDevice =
            preferredIdx >= 0 ? videoInputs[preferredIdx] : videoInputs[0];

          if (targetDevice && targetDevice.deviceId) {
            initialStream.getTracks().forEach((t) => t.stop());
            chosenStream = await navigator.mediaDevices.getUserMedia({
              video: { deviceId: { exact: targetDevice.deviceId } },
              audio: false,
            });
          }
        }

        if (cancelled) {
          chosenStream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = chosenStream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = chosenStream;
          video.muted = true;
          video.playsInline = true;
          await video.play().catch(() => {});
          setCameraReady(true);
        }
      } catch {
        if (!cancelled) {
          setCameraError(
            "Webcam busy or blocked. Close other apps using the camera and allow permission."
          );
        }
      }
    }

    initCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, deviceIndex]);

  const handlePointerDown = (e: React.PointerEvent) => {
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.dragging) return;
    setOffset({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setScale((s) => Math.max(0.5, Math.min(2.0, +(s + delta).toFixed(2))));
  };

  if (!isOpen || !dish) return null;

  const ModelViewerTag = "model-viewer" as any;

  return (
    <div
      className="fixed inset-0 z-[4980] bg-zinc-950 overflow-hidden select-none touch-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
    >
      {/* Live Webcam Feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="fixed inset-0 w-full h-full object-cover z-[4985]"
      />

      {/* Centered Draggable 3D Dish with Contact Shadow & Table Ring */}
      <div
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
        }}
        className="fixed inset-0 z-[4990] flex items-center justify-center pointer-events-none transition-transform duration-75"
      >
        <div className="relative w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] flex items-center justify-center">
          <div className="absolute bottom-12 w-56 h-16 rounded-[100%] bg-black/55 blur-md pointer-events-none" />
          <div className="absolute bottom-11 w-64 h-20 rounded-[100%] border-2 border-amber-400/65 shadow-[0_0_25px_rgba(245,158,11,0.35)] pointer-events-none" />

          <ModelViewerTag
            src={dish.model}
            alt={dish.name}
            auto-rotate={autoRotate ? "" : undefined}
            rotation-per-second="24deg"
            camera-orbit="0deg 62deg 105%"
            shadow-intensity="1.4"
            shadow-softness="0.85"
            exposure="1.15"
            interaction-prompt="none"
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: "transparent",
              "--poster-color": "transparent",
            }}
          />
        </div>
      </div>

      {/* Top Smart Dish HUD */}
      <div className="fixed top-4 left-4 right-4 z-[5000] flex items-center justify-between pointer-events-none">
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/15 bg-zinc-950/80 px-4 py-2.5 backdrop-blur-xl shadow-xl"
        >
          <div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Smart Table AR {cameraReady && devices[deviceIndex % Math.max(1, devices.length)]?.label ? `| ${devices[deviceIndex % devices.length].label.slice(0, 22)}` : cameraReady ? "| Live" : ""}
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

        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-auto flex items-center gap-2"
        >
          {devices.length > 1 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeviceIndex((i) => i + 1)}
              className="rounded-xl border-amber-400/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30 backdrop-blur-xl gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5 text-amber-400" />
              Switch Cam
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-xl border-white/15 bg-zinc-950/80 text-white hover:bg-zinc-900 backdrop-blur-xl gap-1.5"
          >
            <X className="h-4 w-4" />
            Exit AR
          </Button>
        </div>
      </div>

      {/* Bottom Interactive Table Placement Controls */}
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
              <span>Drag anywhere to place on table | Scroll or tap to resize</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setScale((s) => Math.max(0.5, +(s - 0.12).toFixed(2)))}
              className="h-8 px-2.5 text-xs bg-zinc-900 border border-zinc-700 hover:bg-zinc-800"
            >
              <Minus className="h-3.5 w-3.5 mr-1" /> Smaller
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setScale((s) => Math.min(2.0, +(s + 0.12).toFixed(2)))}
              className="h-8 px-2.5 text-xs bg-zinc-900 border border-zinc-700 hover:bg-zinc-800"
            >
              <Plus className="h-3.5 w-3.5 mr-1" /> Larger
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAutoRotate((r) => !r)}
              className="h-8 px-2.5 text-xs bg-zinc-900 border border-zinc-700 hover:bg-zinc-800"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" /> {autoRotate ? "Pause Spin" : "Spin"}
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
