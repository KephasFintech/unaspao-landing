<script setup lang="ts">
import { computed, ref } from 'vue';
import PolishMenuDock from './components/PolishMenuDock.vue';
import GallerySlide from './components/GallerySlide.vue';
import ServicesSlide from './components/ServicesSlide.vue';
import PoliciesSlide from './components/PoliciesSlide.vue';
import { POLISH_SECTIONS } from './data/polishThemes';
import { useStudioCatalog } from './composables/useStudioCatalog';
import { useParallax25D } from './composables/useParallax25D';

const { loading, error, data, isConfigured, instagramUrl, whatsappLink } = useStudioCatalog();
const { currentX, currentY, spotlightPosition, portraitTransform } = useParallax25D();

const activeIndex = ref<number>(0);
const activeTheme = computed(() => POLISH_SECTIONS[activeIndex.value] ?? POLISH_SECTIONS[0]);

function selectSection(index: number): void {
    activeIndex.value = index;
}
</script>

<template>
    <div class="relative flex h-screen w-screen flex-col justify-between overflow-hidden bg-[#09080c] text-white">
        <!-- FULL-BLEED DARKENED PAOLA PORTRAIT BACKDROP WITH 2.5D DEPTH -->
        <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <img
                src="/images/paola-portrait-hd.jpg"
                alt="Paola Hernández — Uñaspao"
                class="h-full w-full object-cover object-[center_26%] opacity-75 will-change-transform"
                :style="{ transform: portraitTransform(1.11 + activeIndex * 0.015) }"
            />
            <div class="absolute inset-0 bg-gradient-to-r from-[#09080c]/90 via-[#09080c]/40 to-[#09080c]/75" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#09080c]/88 via-transparent to-[#09080c]/65" />
            <!-- Editorial 2.5D ambient spotlight following pointer / gentle breathing -->
            <div
                class="absolute inset-0 transition-opacity duration-500"
                :style="{
                    background: `radial-gradient(circle at ${spotlightPosition.x}% ${spotlightPosition.y}%, ${activeTheme.glow} 0%, rgba(255,255,255,0.12) 18%, transparent 56%)`,
                    opacity: 0.92,
                }"
            />
        </div>

        <!-- Minimal Top Header -->
        <header class="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-4 sm:px-6 sm:pt-5">
            <button type="button" class="flex items-center gap-3 text-left" @click="selectSection(0)">
                <img src="/images/paola-logo.jpg" alt="Uñaspao" class="h-10 w-10 rounded-2xl object-cover ring-1 ring-white/25" />
                <div class="leading-tight">
                    <p class="text-sm font-bold tracking-tight text-white">Uñaspao</p>
                    <p class="text-[10px] font-semibold tracking-[0.18em] text-white/60 uppercase">by Paola Hernández</p>
                </div>
            </button>

            <div class="flex items-center gap-2">
                <a
                    :href="instagramUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="glass-pill hidden rounded-full px-3.5 py-2 text-xs font-semibold text-white/85 transition hover:bg-white/15 sm:inline-flex"
                >
                    @unaspao13
                </a>
                <a
                    :href="whatsappLink()"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#141218] transition hover:bg-white/90"
                >
                    Agendar cita
                </a>
            </div>
        </header>

        <!-- SMOOTH HORIZONTAL 4-SLIDE CAROUSEL -->
        <main class="relative z-10 flex-1 overflow-hidden">
            <div
                class="carousel-track flex h-full w-full"
                :style="{ transform: `translateX(-${activeIndex * 100}%)` }"
            >
                <!-- SLIDE 0: INICIO -->
                <section class="flex h-full w-full shrink-0 items-center">
                    <div class="mx-auto w-full max-w-6xl px-4 sm:px-6">
                        <div
                            class="max-w-xl will-change-transform"
                            :style="{ transform: `translate3d(${(currentX * 14).toFixed(2)}px, ${(currentY * 9).toFixed(2)}px, 0)` }"
                        >
                            <span
                                class="glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[10px] font-semibold tracking-[0.22em] uppercase"
                                :style="{ color: activeTheme.accentSoft }"
                            >
                                <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: activeTheme.color }" />
                                Nail Studio · Paola Hernández
                            </span>

                            <h1 class="font-editorial mt-4 text-5xl leading-[1.02] text-white sm:text-7xl">
                                Arte y precisión<br />
                                <span :style="{ color: activeTheme.color }" class="transition-colors duration-500">en cada set.</span>
                            </h1>

                            <p class="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
                                Diseños exclusivos, acabado impecable y cuidado real para tus manos. Explora nuestra galería y precios actualizados en vivo.
                            </p>

                            <div class="mt-7 flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    class="rounded-2xl bg-white px-6 py-3.5 text-xs font-bold text-[#141218] transition hover:bg-white/90"
                                    @click="selectSection(1)"
                                >
                                    Ver Galería →
                                </button>
                                <button
                                    type="button"
                                    class="glass-pill rounded-2xl px-6 py-3.5 text-xs font-semibold text-white transition hover:bg-white/15"
                                    @click="selectSection(2)"
                                >
                                    Servicios y Precios
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- SLIDE 1: GALERÍA -->
                <section class="flex h-full w-full shrink-0 items-center">
                    <GallerySlide :accent-color="activeTheme.color" :whatsapp-link="whatsappLink" />
                </section>

                <!-- SLIDE 2: SERVICIOS Y PRECIOS (EN VIVO DESDE RENDER) -->
                <section class="flex h-full w-full shrink-0 items-center">
                    <ServicesSlide
                        :accent-color="activeTheme.color"
                        :loading="loading"
                        :error="error"
                        :is-configured="isConfigured"
                        :catalog="data"
                        :whatsapp-link="whatsappLink"
                    />
                </section>

                <!-- SLIDE 3: CITAS, POLÍTICAS Y UBICACIÓN -->
                <section class="flex h-full w-full shrink-0 items-center">
                    <PoliciesSlide
                        :accent-color="activeTheme.color"
                        :booking-url="whatsappLink()"
                        :instagram-url="instagramUrl"
                    />
                </section>
            </div>
        </main>

        <!-- SLEEK COMPACT FLOATING BOTTOM PILL MENU -->
        <PolishMenuDock :sections="POLISH_SECTIONS" :active-index="activeIndex" @select="selectSection" />
    </div>
</template>
