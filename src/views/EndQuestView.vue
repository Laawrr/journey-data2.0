<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { QUEST_BANNERS } from '@/data/storyArtwork'
import { useProgressStore } from '@/stores/progress'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const progressStore = useProgressStore()
const previewRoleLabel = computed(() => authStore.previewRoleLabel || 'Teacher')

onMounted(() => {
  if (authStore.canBypassModuleLocks) {
    return
  }

  progressStore.startQuest('end-quest')
  if (!progressStore.hasPassedJourney) {
    void progressStore.markJourneyPassed()
  }
})

function returnToAdminDashboard() {
  router.push({ name: 'admin-dashboard' })
}
</script>

<template>
  <section class="page-grid end-page">
    <div v-if="authStore.canBypassModuleLocks" class="preview-toolbar">
      <div class="teacher-preview-banner" role="status">
        {{ previewRoleLabel }} Preview Mode - ending content is unlocked and progress is read-only.
      </div>
      <button class="button button-secondary preview-toolbar__button" type="button" @click="returnToAdminDashboard">
        <span aria-hidden="true">←</span>
        Back to Admin Dashboard
      </button>
    </div>

    <div class="end-layout animate-fade-up">
      <section class="end-top-banner" aria-label="Journey ending banner">
        <img class="end-top-banner__image" :src="QUEST_BANNERS.endQuest" alt="The journey ends banner" />
      </section>

      <article class="page-card section-card end-scene">
        <div class="end-scene__content">
          <header class="end-scene__header">
            <h1 class="heading-lg end-scene__title">The Journey Ends</h1>
          </header>

          <div class="end-scene__body">
            <p class="end-scene__line">
              The King smiles as the truth about the numbers is finally revealed.
            </p>

            <p class="end-scene__line end-scene__lead">The Data Explorer explains:</p>

            <blockquote class="end-scene__quote">
              <p>
                “My King, I have discovered the truth about the numbers!<br />
                The Mean shows the overall average of all the values.<br />
                The Median reveals the true center when extreme values exist.<br />
                The Mode shows the value that appears most often.”
              </p>
            </blockquote>

            <p class="end-scene__line">The villagers now understand.</p>

            <p class="end-scene__line end-scene__lesson-lead">And you, Data Explorer, have learned:</p>
            <p class="end-scene__line end-scene__lesson">
              “To draw conclusions, we must choose the right measure.”
            </p>

            <div class="end-scene__actions">
              <RouterLink class="button button-accent" :to="{ name: 'dashboard' }">Back to Dashboard</RouterLink>
            </div>
          </div>
        </div>
      </article>
    </div>

  </section>
</template>

<style scoped>
.end-page {
  align-content: start;
  justify-items: center;
}

.end-layout {
  width: min(100%, 72rem);
  margin-inline: auto;
  display: grid;
  gap: 1.15rem;
}

.preview-toolbar {
  width: min(100%, 72rem);
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 0.75rem;
}

.teacher-preview-banner {
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-height: 2.75rem;
  padding: 0.7rem 1rem;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(66, 133, 104, 0.24);
  background: rgba(167, 210, 203, 0.28);
  color: #28574d;
  font-weight: 800;
  line-height: 1.4;
}

.preview-toolbar__button {
  flex: 0 0 auto;
}

.end-top-banner {
  width: 100%;
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid rgba(135, 76, 98, 0.18);
  box-shadow: 0 16px 34px rgba(58, 38, 48, 0.12);
}

.end-top-banner__image {
  display: block;
  width: 100%;
  height: auto;
}

.end-scene {
  position: relative;
  width: 100%;
  overflow: hidden;
  text-align: center;
  border: 1px solid rgba(135, 76, 98, 0.16);
  background: transparent;
  box-shadow: 0 20px 48px rgba(58, 38, 48, 0.1);
  min-height: clamp(31rem, 66vh, 43rem);
}

.end-scene::before {
  position: absolute;
  inset: 0;
  content: '';
  z-index: 0;
  pointer-events: none;
  background: url('/story-assets/endbackground.png') center / cover no-repeat;
  opacity: 0.96;
}

.end-scene::after {
  position: absolute;
  inset: 0;
  content: '';
  z-index: 0;
  pointer-events: none;
  background: linear-gradient(180deg, rgba(255, 250, 244, 0.3), rgba(245, 238, 242, 0.38));
}

.end-scene__content {
  position: relative;
  z-index: 1;
  max-width: min(100%, 58rem);
  margin: 0 auto;
  padding: clamp(1.1rem, 2.6vw, 2rem) clamp(0.9rem, 3.2vw, 2.4rem);
  border-radius: var(--radius-lg);
}

.end-scene__header {
  margin-bottom: 0.25rem;
}

.end-scene__title {
  margin: 0;
  letter-spacing: 0.02em;
  color: var(--color-text, #3a2630);
}

.end-scene__body {
  display: grid;
  gap: 1rem;
  text-align: center;
  color: #4f4047;
  line-height: 1.65;
  max-width: 50rem;
  margin-inline: auto;
}

.end-scene__line {
  margin: 0;
  font-size: clamp(0.98rem, 2.1vw, 1.05rem);
}

.end-scene__lead {
  font-weight: 600;
  color: var(--color-text, #3a2630);
}

.end-scene__lesson-lead {
  margin-top: 0.35rem;
}

.end-scene__lesson {
  font-style: italic;
  color: var(--color-text, #3a2630);
}

.end-scene__quote {
  margin: 0.25rem 0 0;
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
  text-align: center;
  font-style: italic;
  color: var(--color-text, #3a2630);
}

.end-scene__quote p {
  margin: 0;
  font-size: clamp(0.95rem, 2vw, 1.02rem);
  line-height: 1.65;
}

.end-scene__actions {
  margin-top: 1.25rem;
  display: flex;
  justify-content: center;
}

@media (max-width: 760px) {
  .preview-toolbar {
    flex-direction: column;
  }

  .preview-toolbar__button {
    width: 100%;
  }

  .end-layout {
    width: 100%;
    gap: 0.9rem;
  }

  .end-scene {
    min-height: 34rem;
  }

  .end-scene__content {
    padding-bottom: clamp(1.1rem, 2.6vw, 2rem);
  }
}
</style>
