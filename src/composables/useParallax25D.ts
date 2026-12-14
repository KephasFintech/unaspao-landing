import { computed, onMounted, onUnmounted, ref } from 'vue';

/**
 * Smooth 60fps 2.5D editorial depth & spotlight parallax for full-bleed portraits.
 * Uses universal `mousemove` + `deviceorientation` + subtle ambient drift when idle.
 */
export function useParallax25D() {
    const targetX = ref(0); // normalized -1..1
    const targetY = ref(0);
    const currentX = ref(0);
    const currentY = ref(0);
    const hasPointer = ref(false);

    let rafId = 0;
    let startTime = 0;

    function onMouseMove(e: MouseEvent): void {
        hasPointer.value = true;
        targetX.value = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
        targetY.value = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));
    }

    function onMouseLeave(): void {
        hasPointer.value = false;
        targetX.value = 0;
        targetY.value = 0;
    }

    function onDeviceOrientation(e: DeviceOrientationEvent): void {
        if (hasPointer.value) return;
        if (e.gamma === null || e.beta === null) return;
        targetX.value = Math.max(-1, Math.min(1, e.gamma / 28));
        targetY.value = Math.max(-1, Math.min(1, (e.beta - 45) / 28));
    }

    function tick(now: number): void {
        if (!startTime) startTime = now;
        const t = (now - startTime) / 1000;

        // Gentle ambient breathing drift when pointer is idle
        const ambientX = hasPointer.value ? 0 : Math.sin(t * 0.65) * 0.38;
        const ambientY = hasPointer.value ? 0 : Math.cos(t * 0.48) * 0.26;

        const goalX = targetX.value + ambientX;
        const goalY = targetY.value + ambientY;

        // Smooth responsive lerp
        currentX.value += (goalX - currentX.value) * 0.1;
        currentY.value += (goalY - currentY.value) * 0.1;

        rafId = window.requestAnimationFrame(tick);
    }

    onMounted(() => {
        window.addEventListener('mousemove', onMouseMove, { passive: true });
        document.addEventListener('mouseleave', onMouseLeave, { passive: true });
        window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
        rafId = window.requestAnimationFrame(tick);
    });

    onUnmounted(() => {
        if (rafId) window.cancelAnimationFrame(rafId);
        window.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseleave', onMouseLeave);
        window.removeEventListener('deviceorientation', onDeviceOrientation);
    });

    const spotlightPosition = computed(() => ({
        x: 50 + currentX.value * 40,
        y: 45 + currentY.value * 32,
    }));

    function portraitTransform(baseScale = 1.12): string {
        const tx = (-currentX.value * 36).toFixed(2);
        const ty = (-currentY.value * 24).toFixed(2);
        const ry = (currentX.value * 5.2).toFixed(2);
        const rx = (-currentY.value * 3.6).toFixed(2);
        return `perspective(1000px) translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) scale(${baseScale})`;
    }

    return {
        currentX,
        currentY,
        spotlightPosition,
        portraitTransform,
    };
}
