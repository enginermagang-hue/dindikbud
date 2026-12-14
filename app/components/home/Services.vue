<template>
  <section v-if="isEnabled('layanan') && services.length" class="mt-12 md:mt-16 bg-brand-700 relative overflow-hidden">
    <div class="absolute inset-0 tenun-pattern opacity-30"></div>
    <div class="relative container-page py-12 md:py-14">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-7">
        <div>
          <h2 class="font-display text-[26px] md:text-[28px] font-black tracking-tight text-white">{{ $t('home.servicesTitle') }}</h2>
          <p class="text-[13px] text-white/70 mt-1 max-w-xl">{{ $t('home.servicesSubtitle') }}</p>
        </div>
        <div class="flex items-center gap-2 text-[11.5px] text-white/80">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          {{ $t('home.servicesOnline') }}
        </div>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <NuxtLink
          v-for="row in services"
          :key="row.id"
          :to="localePath('/layanan/' + row.slug)"
          class="group bg-[var(--surface)] rounded-2xl p-4 md:p-5 transition hover:-translate-y-1 hover:shadow-xl"
        >
          <div class="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 grid place-items-center mb-3 group-hover:bg-brand-700 group-hover:text-white transition">
            <img v-if="row.iconImageId" :src="`/api/media/${row.iconImageId}`" alt="" class="w-full h-full object-cover rounded-xl" />
            <LayananIcon v-else :name="row.icon" class="w-5 h-5" />
          </div>
          <h3 class="text-[13.5px] font-bold leading-snug text-[var(--text)] group-hover:text-brand-700 line-clamp-2">{{ row.title }}</h3>
          <p v-if="row.description" class="mt-1.5 text-[11.5px] leading-relaxed text-[var(--text-secondary)] line-clamp-2">{{ row.description }}</p>
          <span class="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 opacity-0 group-hover:opacity-100 transition">
            {{ $t('home.open') }}
            <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </span>
        </NuxtLink>
      </div>

      <div class="mt-7 text-center">
        <NuxtLink :to="localePath('/layanan')" class="inline-flex h-10 px-5 rounded-full bg-white/10 border border-white/30 text-white text-[12.5px] font-semibold items-center gap-2 hover:bg-white/20 transition">
          {{ $t('home.allServices') }}
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { isEnabled } = useModules()
const { data } = await useFetch<any[]>('/api/layanan?limit=8')
const services = computed(() => data.value || [])
</script>

<style scoped>
.tenun-pattern {
  background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.08'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}
</style>
