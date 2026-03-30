<template>
  <section class="page-card section-card stack-lg">
    <span class="eyebrow">Not Found</span>
    <div class="stack-sm">
      <h1 class="heading-lg">This route is outside the map.</h1>
      <p class="text-soft">Return to the dashboard to continue the learning journey.</p>
    </div>
    <RouterLink class="button button-primary" :to="{ name: 'dashboard' }">
      Go to Dashboard
    </RouterLink>
  </section>
</template>
