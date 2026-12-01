<script setup lang="ts">
const items = [
    { name: "Vigi", username: "mhmmdvg", body: "Incredible UI!" },
    { name: "Shadcn", username: "shadcn", body: "Also uses my UI library!" },
    { name: "Lee Rob", username: "leerob", body: "I'm at a loss for words. This sucks!" },
    { name: "Github", username: "github", body: "Take a look at his Github!" },
    { name: "Muhammad Askar", username: "muhammadaskar", body: "He looks capable! Hire him." }
]
</script>

<template>
    <div class="group/marquee relative flex w-full gap-x-4 overflow-hidden p-2">
        <div class="absolute top-0 left-0 z-10 h-full w-8 bg-linear-to-r from-background to-transparent"></div>
        <div class="absolute top-0 right-0 z-10 h-full w-8 bg-linear-to-l from-background to-transparent"></div>
        <div
                v-for="copy in 6"
                :key="copy"
                :aria-hidden="copy > 1"
                class="flex shrink-0 animate-marquee justify-around gap-4 group-hover/marquee:[animation-play-state:paused]"
            >
                <div
                        v-for="item in items"
                        :key="item.username"
                        class="flex min-w-64 flex-col space-y-3 overflow-hidden rounded-lg border bg-card transition-all hover:bg-muted"
                    >
                        <div class="flex items-center gap-x-3 px-4 pt-3 pb-2">
                            <img class="size-6 shrink-0 rounded-full bg-muted" :src="`https://github.com/${item.username}.png`" alt="" loading="lazy" />
                            <div class="flex flex-col gap-y-1">
                                <p class="text-sm leading-none font-medium text-foreground">{{ item.name }}</p>
                                <code class="text-sm leading-none text-muted-foreground">@{{ item.username }}</code>
                            </div>
                        </div>
                        <p class="px-4 pt-2 pb-3 text-sm text-accent-foreground">{{ item.body }}</p>
                    </div>
            </div>
    </div>
</template>
