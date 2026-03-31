<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import CertificateTemplate from '@/components/admin/CertificateTemplate.vue'
import { downloadAdminJsonReport, printAdminPage } from '@/services/adminReports'
import { getCertificateDataForStudent } from '@/services/adminService'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const route = useRoute()

const certificate = ref(null)
const meta = ref(null)
const isLoading = ref(false)
const error = ref('')
const lastPrintedRoute = ref('')

async function loadCertificate() {
  isLoading.value = true
  error.value = ''

  try {
    const result = await getCertificateDataForStudent(authStore.user, route.params.id)
    certificate.value = result.data
    meta.value = result.meta

    if (route.query.print === '1' && lastPrintedRoute.value !== route.fullPath) {
      lastPrintedRoute.value = route.fullPath
      await nextTick()
      printAdminPage()
    }
  } catch (loadError) {
    error.value = loadError.message || 'Unable to load the certificate data.'
  } finally {
    isLoading.value = false
  }
}

function downloadCertificateData() {
  if (!certificate.value) {
    return
  }

  downloadAdminJsonReport(
    {
      certificate: certificate.value,
      generatedBy: authStore.user?.fullName || authStore.user?.email || 'Teacher',
      generatedAt: new Date().toISOString()
    },
    `certificate-${certificate.value.studentName || 'student'}`
  )
}

function handleOnline() {
  loadCertificate()
}

watch(
  () => route.params.id,
  () => {
    loadCertificate()
  },
  {
    immediate: true
  }
)

onMounted(() => {
  window.addEventListener('online', handleOnline)
})

onBeforeUnmount(() => {
  window.removeEventListener('online', handleOnline)
})
</script>

<template>
  <section class="page-grid">
    <section class="page-card section-card stack-md">
      <div class="certificate-view__top page-head">
        <div class="stack-sm">
          <span class="eyebrow">Certificate Preview</span>
          <h2 class="heading-md">
            {{ certificate?.studentName || 'Student Certificate' }}
          </h2>
          <p class="text-soft">
            Print this page directly, or download the certificate data for future PDF/export work.
          </p>
          <p v-if="meta?.warning" class="error-text">{{ meta.warning }}</p>
          <p v-if="error" class="error-text">{{ error }}</p>
          <p v-if="certificate && !certificate.ready" class="error-text">
            This learner does not fully meet the certificate conditions yet. The preview remains
            available for review.
          </p>
        </div>

        <div class="certificate-view__actions page-actions no-print">
          <button class="button button-secondary" type="button" @click="loadCertificate">
            {{ isLoading ? 'Refreshing...' : 'Refresh Certificate' }}
          </button>
          <button class="button button-secondary" type="button" @click="printAdminPage">Print Certificate</button>
          <button class="button button-accent" type="button" @click="downloadCertificateData">
            Download JSON
          </button>
        </div>
      </div>
    </section>

    <CertificateTemplate v-if="certificate" :certificate="certificate" />
  </section>
</template>

<style scoped>
.certificate-view__top {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

.certificate-view__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: flex-end;
}
</style>
