"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import {
  CAMERA_ORBIT_LIMITS,
  CAMERA_ZOOM,
  CATEGORY_SWIPE,
  clampCameraPosition,
  getAdjacentCategory,
  getCategoryPreset,
  getProductFocusPreset,
} from "@/data/cameraPresets";
import { getProductById } from "@/data/products";
import { motionDuration, motionEase } from "@/lib/motion";
import { useCartStore } from "@/store/cartStore";
import { showroomStore, useShowroomStore } from "@/store/showroomStore";

type CameraSnapshot = {
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  yaw: number;
  pitch: number;
};

export function CameraController() {
  const { camera, gl } = useThree();
  const { category, selectedProductId, isMobile, isPanelOpen } =
    useShowroomStore();
  const cartOpen = useCartStore().isOpen;

  const lookTarget = useRef(new THREE.Vector3(...getCategoryPreset("all").target));
  const desiredPos = useRef(
    new THREE.Vector3(...getCategoryPreset("all").position),
  );
  const orbit = useRef({ yaw: 0, pitch: 0 });
  const drag = useRef({
    active: false,
    pointerId: -1,
    x: 0,
    y: 0,
    yaw: 0,
    pitch: 0,
    moved: false,
    startedAt: 0,
  });
  const pinch = useRef({
    active: false,
    startDistance: 0,
    startRadius: 0,
  });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const animating = useRef(false);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const restoreRef = useRef<CameraSnapshot | null>(null);
  const lastFocusId = useRef<string | null>(null);
  const lastCategory = useRef(category);
  const interactionLocked = useRef(false);

  const tmpOffset = useRef(new THREE.Vector3());
  const tmpSpherical = useRef(new THREE.Spherical());
  const tmpNext = useRef(new THREE.Vector3());

  useEffect(() => {
    interactionLocked.current = isPanelOpen || cartOpen;
    if (interactionLocked.current) {
      drag.current.active = false;
      pinch.current.active = false;
      pointers.current.clear();
    }
  }, [isPanelOpen, cartOpen]);

  const animateTo = (
    toPos: THREE.Vector3,
    toTarget: THREE.Vector3,
    toFov: number,
    duration = 1.2,
    resetOrbit = true,
  ) => {
    tweenRef.current?.kill();

    const fromPos = desiredPos.current.clone();
    const fromTarget = lookTarget.current.clone();
    const proxy = {
      px: fromPos.x,
      py: fromPos.y,
      pz: fromPos.z,
      tx: fromTarget.x,
      ty: fromTarget.y,
      tz: fromTarget.z,
      fov: "fov" in camera ? camera.fov : 48,
    };

    animating.current = true;
    drag.current.active = false;

    if (resetOrbit) {
      orbit.current.yaw = 0;
      orbit.current.pitch = 0;
    }

    const [cx, cy, cz] = clampCameraPosition(toPos.x, toPos.y, toPos.z);
    const clampedPos = new THREE.Vector3(cx, cy, cz);

    tweenRef.current = gsap.to(proxy, {
      px: clampedPos.x,
      py: clampedPos.y,
      pz: clampedPos.z,
      tx: toTarget.x,
      ty: toTarget.y,
      tz: toTarget.z,
      fov: toFov,
      duration: motionDuration(duration),
      ease: motionEase("power3.inOut"),
      onUpdate: () => {
        desiredPos.current.set(proxy.px, proxy.py, proxy.pz);
        lookTarget.current.set(proxy.tx, proxy.ty, proxy.tz);
        if ("fov" in camera) {
          camera.fov = proxy.fov;
          camera.updateProjectionMatrix();
        }
      },
      onComplete: () => {
        animating.current = false;
        tweenRef.current = null;
      },
    });
  };

  useEffect(() => {
    const categoryChanged = lastCategory.current !== category;
    lastCategory.current = category;

    if (categoryChanged) {
      restoreRef.current = null;
      lastFocusId.current = null;
      const preset = getCategoryPreset(category, isMobile);
      animateTo(
        new THREE.Vector3(...preset.position),
        new THREE.Vector3(...preset.target),
        preset.fov ?? 48,
        1.25,
        true,
      );
      return;
    }

    // Focus while the details panel is open; restore as soon as it begins closing
    if (selectedProductId && isPanelOpen) {
      const product = getProductById(selectedProductId);
      if (!product) return;

      if (lastFocusId.current !== selectedProductId) {
        if (!restoreRef.current) {
          restoreRef.current = {
            position: desiredPos.current.clone(),
            target: lookTarget.current.clone(),
            fov: "fov" in camera ? camera.fov : 48,
            yaw: orbit.current.yaw,
            pitch: orbit.current.pitch,
          };
        }
        lastFocusId.current = selectedProductId;
        const focus = getProductFocusPreset(product, isMobile);
        animateTo(
          new THREE.Vector3(...focus.position),
          new THREE.Vector3(...focus.target),
          focus.fov ?? 32,
          0.9,
          true,
        );
      }
      return;
    }

    if (lastFocusId.current || restoreRef.current) {
      const snapshot = restoreRef.current;
      lastFocusId.current = null;
      restoreRef.current = null;

      if (snapshot) {
        orbit.current.yaw = snapshot.yaw;
        orbit.current.pitch = snapshot.pitch;
        animateTo(
          snapshot.position,
          snapshot.target,
          snapshot.fov,
          0.85,
          false,
        );
      } else {
        const preset = getCategoryPreset(category, isMobile);
        animateTo(
          new THREE.Vector3(...preset.position),
          new THREE.Vector3(...preset.target),
          preset.fov ?? 48,
          1.0,
          true,
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animateTo closes over stable refs
  }, [category, selectedProductId, isPanelOpen, camera, isMobile]);

  useEffect(() => {
    return () => {
      tweenRef.current?.kill();
      tweenRef.current = null;
    };
  }, []);

  useEffect(() => {
    const element = gl.domElement;
    const sensitivity = isMobile ? 0.0052 : 0.0032;
    const yawLimit = isMobile
      ? CAMERA_ORBIT_LIMITS.yaw * 0.85
      : CAMERA_ORBIT_LIMITS.yaw;

    const getPointerDistance = () => {
      const pts = [...pointers.current.values()];
      if (pts.length < 2) return 0;
      const dx = pts[0].x - pts[1].x;
      const dy = pts[0].y - pts[1].y;
      return Math.hypot(dx, dy);
    };

    const applyZoomDelta = (delta: number) => {
      if (animating.current || interactionLocked.current) return;
      const offset = tmpOffset.current.subVectors(
        desiredPos.current,
        lookTarget.current,
      );
      const spherical = tmpSpherical.current.setFromVector3(offset);
      spherical.radius = THREE.MathUtils.clamp(
        spherical.radius + delta,
        CAMERA_ZOOM.minDistance,
        CAMERA_ZOOM.maxDistance,
      );
      const next = tmpNext.current
        .setFromSpherical(spherical)
        .add(lookTarget.current);
      const [cx, cy, cz] = clampCameraPosition(next.x, next.y, next.z);
      desiredPos.current.set(cx, cy, cz);
    };

    const tryCategorySwipe = (dx: number, dy: number, elapsed: number) => {
      if (!isMobile || interactionLocked.current || animating.current) {
        return false;
      }
      if (elapsed > CATEGORY_SWIPE.maxDurationMs) return false;
      if (Math.abs(dx) < CATEGORY_SWIPE.minDistance) return false;
      if (Math.abs(dx) < Math.abs(dy) * CATEGORY_SWIPE.ratio) return false;

      const direction: -1 | 1 = dx < 0 ? 1 : -1;
      const current = showroomStore.getSnapshot().category;
      const next = getAdjacentCategory(current, direction);
      if (next !== current) {
        orbit.current.yaw = drag.current.yaw;
        orbit.current.pitch = drag.current.pitch;
        showroomStore.setCategory(next);
        return true;
      }
      return false;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (animating.current || interactionLocked.current) return;

      pointers.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });

      if (pointers.current.size === 2) {
        drag.current.active = false;
        pinch.current.active = true;
        pinch.current.startDistance = getPointerDistance();
        pinch.current.startRadius = desiredPos.current.distanceTo(
          lookTarget.current,
        );
        return;
      }

      drag.current.active = true;
      drag.current.pointerId = event.pointerId;
      drag.current.x = event.clientX;
      drag.current.y = event.clientY;
      drag.current.yaw = orbit.current.yaw;
      drag.current.pitch = orbit.current.pitch;
      drag.current.moved = false;
      drag.current.startedAt = performance.now();
      element.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (interactionLocked.current) return;

      if (pointers.current.has(event.pointerId)) {
        pointers.current.set(event.pointerId, {
          x: event.clientX,
          y: event.clientY,
        });
      }

      if (pinch.current.active && pointers.current.size >= 2) {
        const distance = getPointerDistance();
        if (pinch.current.startDistance > 0) {
          const scale = pinch.current.startDistance / Math.max(distance, 1);
          const nextRadius = THREE.MathUtils.clamp(
            pinch.current.startRadius * scale,
            CAMERA_ZOOM.minDistance,
            CAMERA_ZOOM.maxDistance,
          );
          const offset = tmpOffset.current
            .subVectors(desiredPos.current, lookTarget.current)
            .setLength(nextRadius);
          const next = lookTarget.current.clone().add(offset);
          const [cx, cy, cz] = clampCameraPosition(next.x, next.y, next.z);
          desiredPos.current.set(cx, cy, cz);
        }
        return;
      }

      if (!drag.current.active || drag.current.pointerId !== event.pointerId) {
        return;
      }

      const dx = event.clientX - drag.current.x;
      const dy = event.clientY - drag.current.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) drag.current.moved = true;

      orbit.current.yaw = THREE.MathUtils.clamp(
        drag.current.yaw - dx * sensitivity,
        -yawLimit,
        yawLimit,
      );
      orbit.current.pitch = THREE.MathUtils.clamp(
        drag.current.pitch - dy * sensitivity,
        CAMERA_ORBIT_LIMITS.pitchMin,
        CAMERA_ORBIT_LIMITS.pitchMax,
      );
    };

    const endPointer = (event: PointerEvent) => {
      const startX = drag.current.x;
      const startY = drag.current.y;
      const startedAt = drag.current.startedAt;
      const wasActive =
        drag.current.active && drag.current.pointerId === event.pointerId;

      pointers.current.delete(event.pointerId);

      if (pointers.current.size < 2) {
        pinch.current.active = false;
      }

      if (wasActive) {
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        const elapsed = performance.now() - startedAt;
        tryCategorySwipe(dx, dy, elapsed);

        drag.current.active = false;
        drag.current.pointerId = -1;
        if (element.hasPointerCapture(event.pointerId)) {
          element.releasePointerCapture(event.pointerId);
        }
      }

      if (
        pointers.current.size === 1 &&
        !animating.current &&
        !interactionLocked.current
      ) {
        const remaining = [...pointers.current.entries()][0];
        drag.current.active = true;
        drag.current.pointerId = remaining[0];
        drag.current.x = remaining[1].x;
        drag.current.y = remaining[1].y;
        drag.current.yaw = orbit.current.yaw;
        drag.current.pitch = orbit.current.pitch;
        drag.current.startedAt = performance.now();
      }
    };

    const onWheel = (event: WheelEvent) => {
      if (interactionLocked.current) return;
      event.preventDefault();
      applyZoomDelta(event.deltaY * CAMERA_ZOOM.wheelFactor);
    };

    const onTouchMove = (event: TouchEvent) => {
      if (event.cancelable) event.preventDefault();
    };

    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("pointermove", onPointerMove);
    element.addEventListener("pointerup", endPointer);
    element.addEventListener("pointercancel", endPointer);
    element.addEventListener("wheel", onWheel, { passive: false });
    element.addEventListener("touchmove", onTouchMove, { passive: false });

    return () => {
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerup", endPointer);
      element.removeEventListener("pointercancel", endPointer);
      element.removeEventListener("wheel", onWheel);
      element.removeEventListener("touchmove", onTouchMove);
    };
  }, [gl, isMobile]);

  useEffect(() => {
    const element = gl.domElement;
    element.tabIndex = 0;
    element.setAttribute("role", "application");
    element.setAttribute(
      "aria-label",
      "3D showroom. Arrow keys look around. Alt + Left or Right changes section.",
    );

    const onKeyDown = (event: KeyboardEvent) => {
      if (interactionLocked.current || animating.current) return;

      const step = isMobile ? 0.08 : 0.06;
      if (event.key === "ArrowLeft" && event.altKey) {
        event.preventDefault();
        showroomStore.setCategory(
          getAdjacentCategory(showroomStore.getSnapshot().category, -1),
        );
        return;
      }
      if (event.key === "ArrowRight" && event.altKey) {
        event.preventDefault();
        showroomStore.setCategory(
          getAdjacentCategory(showroomStore.getSnapshot().category, 1),
        );
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        orbit.current.yaw = THREE.MathUtils.clamp(
          orbit.current.yaw + step,
          -CAMERA_ORBIT_LIMITS.yaw,
          CAMERA_ORBIT_LIMITS.yaw,
        );
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        orbit.current.yaw = THREE.MathUtils.clamp(
          orbit.current.yaw - step,
          -CAMERA_ORBIT_LIMITS.yaw,
          CAMERA_ORBIT_LIMITS.yaw,
        );
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        orbit.current.pitch = THREE.MathUtils.clamp(
          orbit.current.pitch + step * 0.6,
          CAMERA_ORBIT_LIMITS.pitchMin,
          CAMERA_ORBIT_LIMITS.pitchMax,
        );
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        orbit.current.pitch = THREE.MathUtils.clamp(
          orbit.current.pitch - step * 0.6,
          CAMERA_ORBIT_LIMITS.pitchMin,
          CAMERA_ORBIT_LIMITS.pitchMax,
        );
      }
    };

    element.addEventListener("keydown", onKeyDown);
    return () => element.removeEventListener("keydown", onKeyDown);
  }, [gl, isMobile]);

  useFrame(() => {
    const pivot = lookTarget.current;
    const base = desiredPos.current;
    const offset = tmpOffset.current.subVectors(base, pivot);
    const spherical = tmpSpherical.current.setFromVector3(offset);

    spherical.theta += orbit.current.yaw;
    spherical.phi = THREE.MathUtils.clamp(
      spherical.phi + orbit.current.pitch,
      CAMERA_ORBIT_LIMITS.phiMin,
      CAMERA_ORBIT_LIMITS.phiMax,
    );
    spherical.radius = THREE.MathUtils.clamp(
      spherical.radius,
      CAMERA_ZOOM.minDistance,
      CAMERA_ZOOM.maxDistance,
    );

    const next = tmpNext.current.setFromSpherical(spherical).add(pivot);
    const [cx, cy, cz] = clampCameraPosition(next.x, next.y, next.z);
    next.set(cx, cy, cz);

    camera.position.lerp(next, animating.current ? 0.28 : 0.16);
    camera.lookAt(pivot);
  });

  return null;
}
