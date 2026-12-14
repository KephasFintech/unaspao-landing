import { computed, onMounted, onUnmounted, ref } from 'vue';

/**
 * Ultra-subtle luxury editorial camera drift & soft ambient spotlight.
 * Zero 3D face distortion, zero jitter, buttery smooth 60fps easing.
 */
export function useParallax25D() {
    const targetX = ref(0);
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

    function tick(now: number): void {
        if (!startTime) startTime = now;
        const t = (now - startTime) / 1000;

        // Barely perceptible cinematic breathing when idle
        const ambientX = hasPointer.value ? 0 : Math.sin(t * 0.35) * 0.2;
        const ambientY = hasPointer.value ? 0 : Math.cos(t * 0.28) * 0.14;

        const goalX = targetX.value + ambientX;
        const goalY = targetY.value + ambientY;

        // Very slow, silky luxury easing
        currentX.value += (goalX - currentX.value) * 0.045;
        currentY.value += (goalY - currentY.value) * 0.045;

        rafId = window.requestAnimationFrame(tick);
    }

    onMounted(() => {
        window.addEventListener('mousemove', onMouseMove, { passive: true });
        document.addEventListener('mouseleave', onMouseLeave, { passive: true });
        rafId = window.requestAnimationFrame(tick);
    });

    onUnmounted(() => {
        if (rafId) window.cancelAnimationFrame(rafId);
        window.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseleave', onMouseLeave);
    });

    const spotlightPosition = computed(() => ({
        x: 64 + currentX.value * 18,
        y: 40 + currentY.value * 14,
    }));

    function portraitTransform(baseScale = 1.04): string {
        const tx = (-currentX.value * 8).toFixed(2);
        const ty = (-currentY.value * 5).toFixed(2);
        return `translate3d(${tx}px, ${ty}px, 0) scale(${baseScale})`;
    }

    return {
        spotlightPosition,
        portraitTransform,
    };
}
