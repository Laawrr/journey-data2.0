<script setup>
function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : ''
}

defineProps({
  certificate: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <section class="certificate-template page-card">
    <div class="certificate-template__frame">
      <span class="eyebrow">{{ certificate.title }}</span>
      <h1 class="heading-lg">Certificate of Completion</h1>
      <p class="certificate-template__lead">This certifies that</p>
      <h2 class="certificate-template__name">{{ certificate.studentName }}</h2>
      <p class="certificate-template__body">
        has successfully completed the learning quest
        <strong>{{ certificate.achievementTitle }}</strong>
      </p>
      <p class="certificate-template__body">{{ certificate.subtitle }}</p>
      <p class="certificate-template__body">{{ certificate.completionStatement }}</p>
      <p class="certificate-template__meta">Section: {{ certificate.section }}</p>
      <p class="certificate-template__meta">Completed on: {{ formatDate(certificate.completedOn) }}</p>
      <p class="certificate-template__meta">Total Score: {{ certificate.totalScore }}</p>

      <div class="certificate-template__signatures">
        <div>
          <strong>{{ certificate.teacherName }}</strong>
          <span>Teacher / Adviser</span>
        </div>
        <div>
          <strong>{{ certificate.schoolName }}</strong>
          <span>School / Class</span>
        </div>
      </div>

      <p class="certificate-template__footer">{{ certificate.footer }}</p>
    </div>
  </section>
</template>

<style scoped>
.certificate-template {
  padding: 1.5rem;
  background:
    radial-gradient(circle at top right, rgba(242, 211, 136, 0.22), transparent 28%),
    radial-gradient(circle at bottom left, rgba(167, 210, 203, 0.2), transparent 34%),
    rgba(255, 255, 255, 0.92);
}

.certificate-template__frame {
  display: grid;
  gap: 1rem;
  padding: 2rem;
  border: 10px double rgba(135, 76, 98, 0.22);
  border-radius: var(--radius-xl);
  text-align: center;
}

.certificate-template__lead,
.certificate-template__body,
.certificate-template__meta,
.certificate-template__footer {
  margin: 0;
}

.certificate-template__name {
  margin: 0;
  color: var(--color-primary);
  font-family: var(--font-heading);
  font-size: clamp(2rem, 4vw, 3rem);
}

.certificate-template__body {
  line-height: 1.7;
}

.certificate-template__meta {
  color: var(--color-text-soft);
  font-weight: 700;
}

.certificate-template__signatures {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 1rem;
}

.certificate-template__signatures strong,
.certificate-template__signatures span {
  display: block;
}

.certificate-template__signatures span,
.certificate-template__footer {
  color: var(--color-text-soft);
}

@media (max-width: 760px) {
  .certificate-template__frame {
    padding: 1.2rem;
  }

  .certificate-template__signatures {
    grid-template-columns: 1fr;
  }
}
</style>
