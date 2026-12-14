import { computed, onMounted, onUnmounted, ref } from 'vue';

/**
 * Subtle 60fps 2.5D editorial depth & spotlight parallax for full-bleed portraits.
 * Combines smooth pointer tracking on desktop, gyroscope tilt on mobile, and a gentle
 * ambient breathing motion when idle — respecting `prefers-reduced-motion`.
 */
export function useParallax25D() {
    const targetX = ref(0); // normalized -1..1
    const targetY = ref(0);
    const currentX = ref(0);
    const currentY = ref(0);
    const hasPointer = ref(false);

    let rafId = 0;
    let reducedMotion = false;
    let startTime = 0;

    function onPointerMove(e: PointerEvent): void {
        if (reducedMotion || e.pointerType === 'touch') return;
        hasPointer.value = true;
        targetX.value = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY.value = (e.clientY / window.innerHeight - 0.5) * 2;
    }

    function onPointerLeave(): void {
        hasPointer.value = false;
        targetX.value = 0;
        targetY.value = 0;
    }

    function onDeviceOrientation(e: DeviceOrientationEvent): void {
        if (reducedMotion || hasPointer.value) return;
        if (e.gamma === null || e.beta === null) return;
        targetX.value = Math.max(-1, Math.min(1, e.gamma / 30));
        targetY.value = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    }

    function tick(now: number): void {
        if (!startTime) startTime = now;
        const t = (now - startTime) / 1000;

        // Gentle ambient breathing drift when pointer is idle
        const ambientX = hasPointer.value ? 0 : Math.sin(t * 0.55) * 0.35;
        const ambientY = hasPointer.value ? 0 : Math.cos(t * 0.42) * 0.25;

        const goalX = targetX.value + ambientX;
        const goalY = targetY.value + ambientY;

        // Smooth exponential lerp
        currentX.value += (goalX - currentX.value) * 0.08;
        currentY.value += (goalY - currentY.value) * 0.08;

        rafId = window.requestAnimationFrame(tick);
    }

    onMounted(() => {
        reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) return;

        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerleave', onPointerLeave, { passive: true });
        window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
        rafId = window.requestAnimationFrame(tick);
    });

    onUnmounted(() => {
        if (rafId) window.cancelAnimationFrame(rafId);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerleave', onPointerLeave);
        window.removeEventListener('deviceorientation', onDeviceOrientation);
    });

    const spotlightPosition = computed(() => ({
        x: 50 + currentX.value * 36,
        y: 44 + currentY.value * 28,
    }));

    function portraitTransform(baseScale = 1.11): string {
        const tx = (-currentX.value * 32).toFixed(2);
        const ty = (-currentY.value * 20).toFixed(2);
        const ry = (currentX.value * 4.5).toFixed(2);
        const rx = (-currentY.value * 3.2).toFixed(2);
        return `perspective(1100px) translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) scale(${baseScale})`;
    }

    return {
        currentX,
        currentY,
        spotlightPosition,
        portraitTransform,
    };
}
