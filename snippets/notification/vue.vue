<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue"

const show = ref(false)
const card = ref<HTMLDivElement>()

const onPress = (event: MouseEvent) => {
    show.value = card.value?.contains(event.target as Node) ?? false
}

onMounted(() => document.addEventListener("mousedown", onPress))
onUnmounted(() => document.removeEventListener("mousedown", onPress))
</script>

<template>
    <div class="z-10 flex w-full flex-col space-y-4">
        <div
            ref="card"
            class="flex min-w-52 cursor-default flex-col space-y-3 overflow-hidden rounded-lg border bg-card transition-all hover:bg-muted active:scale-110"
            :class="show && 'scale-110'"
        >
            <div class="flex items-center gap-x-3 px-4 pt-3 pb-2">
                <img class="size-6 shrink-0 rounded-full bg-muted" src="https://github.com/mhmmdvg.png" alt="" />
                <div class="flex w-full flex-col">
                    <div class="flex w-full items-center justify-between">
                        <p class="text-sm font-medium text-foreground">Mhmmdvg</p>
                        <p class="text-sm text-muted-foreground">19m ago</p>
                    </div>
                    <p class="text-sm text-accent-foreground">Follow you!</p>
                </div>
            </div>
        </div>
        <div
            v-if="show"
            class="flex w-20 animate-fade-in cursor-pointer items-center space-x-1 self-center overflow-hidden rounded-lg border bg-card p-1 transition-all hover:bg-muted"
        >
            <p>Share</p>
            <svg
                class="size-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
            >
                <path d="M9 14 4 9l5-5" />
                <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
            </svg>
        </div>
    </div>
</template>
