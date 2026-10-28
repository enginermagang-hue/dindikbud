<template>
  <div class="public-site min-h-screen flex flex-col bg-slate-50 text-slate-800">
    <AppHeader />
    <main class="flex-1">
      <slot />
    </main>
    <AppFooter />
  </div>
</template>
