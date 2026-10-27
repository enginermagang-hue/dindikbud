<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-6">{{ $t('nav.agenda') }}</h1>
    <div v-if="pending" class="text-gray-500">{{ $t('common.loading') }}</div>
    <ul v-else class="space-y-4">
      <li v-for="row in items" :key="row.id" class="p-5 bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div class="flex items-start gap-4">
          <div class="w-16 h-16 rounded-lg bg-primary-100 text-primary-700 flex flex-col items-center justify-center font-bold shrink-0">
            <span class="text-xs">{{ monthLabel(row.startAt) }}</span>
            <span class="text-xl">{{ dayOf(row.startAt) }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <h3 class="font-semibold">{{ row.title }}</h3>
            <p class="text-sm text-gray-500 mt-1">
              {{ formatDateTime(row.startAt) }}<template v-if="row.endAt"> – {{ formatDateTime(row.endAt) }}</template>
              <template v-if="row.location"> · {{ row.location }}</template>
            </p>
            <p v-if="row.description" class="text-sm text-gray-600 dark:text-gray-400 mt-2">{{ row.description }}</p>
          </div>
        </div>
      </li>
    </ul>
    <p v-if="!pending && !items.length" class="text-gray-500">{{ $t('common.noData') }}</p>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { data, pending } = await useFetch<any[]>('/api/agenda')
const items = computed(() => data.value || [])

const monthLabel = (input: any) => {
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString('id-ID', { month: 'short' }).replace('.', '')
}
const dayOf = (input: any) => {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? '' : String(d.getDate())
}
const formatDateTime = (input: any) => {
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return input || ''
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
</script>
