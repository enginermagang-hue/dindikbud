<template>
  <div class="public-site min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
    <AppHeader />
    <main class="flex-1">
      <slot />
    </main>
    <AppFooter />
  </div>
</template>
