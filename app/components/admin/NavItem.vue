<template>
  <div
    ref="rootRef"
    class="relative"
    @mouseenter="showTooltip"
    @mouseleave="hideTooltip"
    @focusin="showTooltip"
    @focusout="hideTooltip"
  >
    <!-- Item dengan submenu -->
    <template v-if="item.children?.length">
      <button
        type="button"
        class="group relative w-full flex items-center rounded-xl text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
        :class="[
          collapsed ? 'justify-center gap-0 px-0 py-2.5' : 'gap-3 px-3 py-2.5',
          active
            ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)]'
            : 'text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--text)]',
        ]"
        :aria-expanded="!collapsed && open"
        :aria-controls="`nav-sub-${slug}`"
        :title="collapsed ? item.label : undefined"
        @click="onParentClick"
      >
        <span
          v-if="active"
          class="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[var(--sidebar-accent)]"
          aria-hidden="true"
        />
        <svg
          class="w-[18px] h-[18px] shrink-0"
          :class="active ? 'text-[var(--sidebar-accent)]' : 'text-[var(--text-muted)] group-hover:text-[var(--text)]'"
          xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round" v-html="item.icon"
        />
        <template v-if="!collapsed">
          <span class="sidebar-label flex-1 text-left truncate">{{ item.label }}</span>
          <span
            v-if="totalBadge > 0"
            class="shrink-0 min-w-[20px] h-5 px-1.5 grid place-items-center rounded-full bg-amber-500 text-white text-[10.5px] font-bold leading-none"
          >{{ totalBadge }}</span>
          <svg
            class="w-4 h-4 shrink-0 transition-transform duration-200"
            :class="open ? 'rotate-90' : ''"
            xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </template>
        <span
          v-if="totalBadge > 0 && collapsed"
          class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-[var(--sidebar-bg)]"
          aria-hidden="true"
        />
      </button>

      <div
        v-show="!collapsed && open"
        :id="`nav-sub-${slug}`"
        class="mt-1 ml-[26px] pl-3 border-l border-[var(--sidebar-border)] space-y-0.5"
      >
        <NuxtLink
          v-for="child in item.children"
          :key="child.to"
          :to="child.to"
          class="flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
          :class="
            isNavChildActive(route.path, child.to)
              ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)]'
              : 'text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--text)]'
          "
          :aria-current="isNavChildActive(route.path, child.to) ? 'page' : undefined"
        >
          <span
            class="w-1.5 h-1.5 rounded-full shrink-0"
            :class="isNavChildActive(route.path, child.to) ? 'bg-[var(--sidebar-accent)]' : 'bg-[var(--text-muted)]'"
          />
          <span class="flex-1 text-left truncate">{{ child.label }}</span>
          <span
            v-if="childBadge(child.badgeKey) > 0"
            class="shrink-0 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-amber-500 text-white text-[10px] font-bold leading-none"
          >{{ childBadge(child.badgeKey) }}</span>
        </NuxtLink>
      </div>
    </template>

    <!-- Item tunggal -->
    <NuxtLink
      v-else
      :to="item.to"
      class="group relative flex items-center rounded-xl text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
      :class="[
        collapsed ? 'justify-center gap-0 px-0 py-2.5' : 'gap-3 px-3 py-2.5',
        active
          ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)]'
          : 'text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--text)]',
      ]"
      :aria-current="active ? 'page' : undefined"
      :title="collapsed ? item.label : undefined"
    >
      <span
        v-if="active"
        class="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[var(--sidebar-accent)]"
        aria-hidden="true"
      />
      <svg
        class="w-[18px] h-[18px] shrink-0"
        :class="active ? 'text-[var(--sidebar-accent)]' : 'text-[var(--text-muted)] group-hover:text-[var(--text)]'"
        xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linecap="round" stroke-linejoin="round" v-html="item.icon"
      />
      <template v-if="!collapsed">
        <span class="sidebar-label flex-1 text-left truncate">{{ item.label }}</span>
        <span
          v-if="ownBadge > 0"
          class="shrink-0 min-w-[20px] h-5 px-1.5 grid place-items-center rounded-full bg-amber-500 text-white text-[10.5px] font-bold leading-none"
        >{{ ownBadge }}</span>
      </template>
      <span
        v-if="ownBadge > 0 && collapsed"
        class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-[var(--sidebar-bg)]"
        aria-hidden="true"
      />
    </NuxtLink>

    <!-- Tooltip mode ciut: di-teleport ke body agar tidak terpotong scroll container -->
    <Teleport to="body">
      <div
        v-if="collapsed && tooltipVisible"
        class="sidebar-tooltip"
        :style="tooltipStyle"
        role="tooltip"
      >
        {{ item.label }}
        <span v-if="totalBadge > 0" class="ml-1.5 text-amber-300">{{ totalBadge }}</span>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import type { AdminNavItem, SidebarBadgeKey, SidebarCounts } from '~/composables/useAdminNav'

const props = defineProps<{
  item: AdminNavItem
  collapsed: boolean
  open: boolean
  counts: Partial<SidebarCounts>
}>()

const emit = defineEmits<{
  (e: 'toggle-group'): void
  (e: 'open-group'): void
  (e: 'request-expand'): void
}>()

const route = useRoute()

const slug = computed(() => props.item.to.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, ''))
const active = computed(() => isNavItemActive(route.path, props.item))

function childBadge(key?: SidebarBadgeKey) {
  if (!key) return 0
  return Number(props.counts?.[key] ?? 0)
}

const ownBadge = computed(() => childBadge(props.item.badgeKey))

const totalBadge = computed(() => {
  if (!props.item.children?.length) return ownBadge.value
  return props.item.children.reduce((sum, child) => sum + childBadge(child.badgeKey), 0)
})

function onParentClick() {
  // Saat ciut, buka sidebar dulu lalu pastikan submenu terbuka (bukan toggle).
  if (props.collapsed) {
    emit('request-expand')
    emit('open-group')
    return
  }
  emit('toggle-group')
}

/* --- Tooltip (hanya mode ciut) --- */
const rootRef = ref<HTMLElement | null>(null)
const tooltipVisible = ref(false)
const tooltipTop = ref(0)

const tooltipStyle = computed(() => ({ top: `${tooltipTop.value}px`, left: 'calc(var(--sidebar-w-collapsed) + 10px)' }))

function showTooltip() {
  if (!props.collapsed || !import.meta.client) return
  const rect = rootRef.value?.getBoundingClientRect()
  if (!rect) return
  tooltipTop.value = rect.top + rect.height / 2
  tooltipVisible.value = true
}

function hideTooltip() {
  tooltipVisible.value = false
}

// Sembunyikan saat sidebar melebar.
watch(() => props.collapsed, (value) => {
  if (!value) tooltipVisible.value = false
})
</script>

<style scoped>
.sidebar-tooltip {
  transform: translateY(-50%);
}
</style>
