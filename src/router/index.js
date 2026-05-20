import { createRouter, createWebHistory } from 'vue-router'
import { isDemoBypassEnabled } from '@/services/demoAuth'
import { hasSeenIntro, resolvePostAuthRoute } from '@/services/introState'
import { canBypassModuleLocks, resolveDefaultRouteForUser } from '@/services/roles'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'
import { getQuestMetaById } from '@/services/questManifest'

const demoBypassEnabled = isDemoBypassEnabled()
const LoginView = () => import('@/views/LoginView.vue')
const SignupView = () => import('@/views/SignupView.vue')
const DashboardView = () => import('@/views/DashboardView.vue')
const IntroStoryView = () => import('@/views/IntroStoryView.vue')
const QuestView = () => import('@/views/QuestView.vue')
const EndQuestView = () => import('@/views/EndQuestView.vue')
const AdminLayout = () => import('@/views/AdminLayout.vue')
const AdminDashboardView = () => import('@/views/AdminDashboardView.vue')
const AdminStudentsView = () => import('@/views/AdminStudentsView.vue')
const AdminStudentDetailView = () => import('@/views/AdminStudentDetailView.vue')
const AdminLeaderboardView = () => import('@/views/AdminLeaderboardView.vue')
const AdminReportsView = () => import('@/views/AdminReportsView.vue')
const AdminQuizView = () => import('@/views/AdminQuizView.vue')
const NotFoundView = () => import('@/views/NotFoundView.vue')

const routes = [
  {
    path: '/',
    redirect: '/intro'
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: {
      guestOnly: true,
      hideNavbar: true
    }
  },
  {
    path: '/signup',
    name: 'signup',
    component: SignupView,
    meta: {
      guestOnly: true,
      hideNavbar: true
    }
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
    meta: {
      requiresAuth: true,
      studentOnly: true,
      allowTeacherPreview: true
    }
  },
  {
    path: '/intro',
    name: 'intro',
    component: IntroStoryView,
    meta: {
      requiresAuth: true,
      studentOnly: true,
      allowTeacherPreview: true,
      hideNavbar: true,
      fullscreenShell: true
    }
  },
  {
    path: '/quests/:questId',
    name: 'quest',
    component: QuestView,
    props: true,
    meta: {
      requiresAuth: true,
      studentOnly: true,
      allowTeacherPreview: true
    }
  },
  {
    path: '/quests/:questId/:sceneSlug',
    name: 'quest-scene',
    component: QuestView,
    props: true,
    meta: {
      requiresAuth: true,
      studentOnly: true,
      allowTeacherPreview: true
    }
  },
  {
    path: '/end-quest',
    name: 'end-quest',
    component: EndQuestView,
    meta: {
      requiresAuth: true,
      studentOnly: true,
      allowTeacherPreview: true
    }
  },
  {
    path: '/summary',
    redirect: '/dashboard'
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: {
      requiresAuth: true,
      requiresAdmin: true
    },
    children: [
      {
        path: '',
        name: 'admin-dashboard',
        component: AdminDashboardView
      },
      {
        path: 'students',
        name: 'admin-students',
        component: AdminStudentsView
      },
      {
        path: 'students/:id',
        name: 'admin-student-detail',
        component: AdminStudentDetailView
      },
      {
        path: 'leaderboard',
        name: 'admin-leaderboard',
        component: AdminLeaderboardView
      },
      {
        path: 'reports',
        name: 'admin-reports',
        component: AdminReportsView
      },
      {
        path: 'quiz',
        name: 'admin-quiz',
        component: AdminQuizView
      }
    ]
  },
  {
    path: '/admin/reports/print',
    redirect: {
      name: 'admin-reports',
      query: {
        print: '1'
      }
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView
  }
]

function isAdminPath(path = '') {
  return String(path || '').startsWith('/admin')
}

function getAdminLoginRoute() {
  return {
    name: 'login',
    query: {
      redirect: '/admin'
    }
  }
}

export function createAppRouter(pinia) {
  const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior() {
      return { top: 0 }
    }
  })

  router.beforeEach(async (to) => {
    const authStore = useAuthStore(pinia)
    const progressStore = useProgressStore(pinia)
    const isOffline = typeof navigator !== 'undefined' && !navigator.onLine

    if (!authStore.sessionRestored) {
      await authStore.restoreSession()
    }

    const hasTeacherPreviewAccess = canBypassModuleLocks(authStore.modulePreviewUser)

    if (demoBypassEnabled && to.name === 'signup') {
      return { name: 'login' }
    }

    if (
      demoBypassEnabled &&
      authStore.user &&
      !progressStore.hasHydratedProgressFor(authStore.user)
    ) {
      const restored = await progressStore.restorePersistedSnapshot(authStore.user, { persist: false })
      if (!restored) {
        progressStore.applyDemoSession(authStore.user)
      }
    } else if (
      authStore.user &&
      !progressStore.hasHydratedProgressFor(authStore.user)
    ) {
      progressStore.restoreSessionSnapshot(authStore.user, null, { persist: false })
    }

    if (
      !demoBypassEnabled &&
      authStore.user &&
      !authStore.isOfflineLocalSession &&
      (to.meta.requiresAuth || to.meta.guestOnly) &&
      !progressStore.hasHydratedProgressFor(authStore.user) &&
      !isOffline
    ) {
      await progressStore.loadUserProgress(authStore.user, {
        includeFinalSummary: false
      })
    }

    if (to.meta.requiresAdmin) {
      if (!authStore.isAdminAuthenticated) {
        return getAdminLoginRoute()
      }
    }

    if (isOffline && authStore.isAdminAuthenticated && isAdminPath(to.path) && to.name !== 'admin-dashboard') {
      return {
        name: 'admin-dashboard',
        query: { ...to.query, offline: '1' }
      }
    }

    if (to.meta.guestOnly && isAdminPath(to.query.redirect)) {
      if (authStore.isAdminAuthenticated) {
        return '/admin'
      }

      return true
    }

    if (to.meta.guestOnly && authStore.isAuthenticated) {
      const redirectPath = typeof to.query.redirect === 'string' ? to.query.redirect : '/intro'
      return resolvePostAuthRoute(
        authStore.user,
        progressStore.progress,
        redirectPath,
        progressStore.introCompleted
      )
    }

    if (
      to.meta.requiresAuth &&
      !to.meta.requiresAdmin &&
      !authStore.isAuthenticated &&
      !(to.meta.allowTeacherPreview && hasTeacherPreviewAccess)
    ) {
      return {
        name: 'login',
        query: {
          redirect: to.fullPath
        }
      }
    }

    if (
      to.meta.studentOnly &&
      authStore.isAdminAuthenticated &&
      !authStore.user &&
      !(to.meta.allowTeacherPreview && hasTeacherPreviewAccess)
    ) {
      return '/admin'
    }

    if (
      to.meta.studentOnly &&
      !(to.meta.allowTeacherPreview && hasTeacherPreviewAccess) &&
      to.name !== 'intro' &&
      !hasSeenIntro(progressStore.progress, progressStore.introCompleted)
    ) {
      return resolvePostAuthRoute(
        authStore.user,
        progressStore.progress,
        to.fullPath,
        progressStore.introCompleted
      )
    }

    if (to.name === 'quest' || to.name === 'quest-scene') {
      const {
        getQuestThreeAccessibleSceneOrder,
        getQuestThreeSceneBySlug,
        getQuestThreeSceneSlug
      } = await import('@/data/questThreeRouteMap')
      const questId = String(to.params.questId)
      const quest = getQuestMetaById(questId)

      if (!quest || quest.type !== 'quest') {
        return { name: 'not-found' }
      }

      if (!hasTeacherPreviewAccess && !progressStore.isQuestUnlocked(questId)) {
        return { name: 'dashboard' }
      }

      if (questId === 'quest-3') {
        const record = progressStore.progress.quests['quest-3']

        if (to.name === 'quest') {
          return {
            name: 'quest-scene',
            params: {
              questId,
              sceneSlug: getQuestThreeSceneSlug(1)
            },
            query: to.query
          }
        }

        const requestedScene = getQuestThreeSceneBySlug(String(to.params.sceneSlug || ''))
        const accessibleSceneOrder = getQuestThreeAccessibleSceneOrder(
          record?.answer,
          Boolean(record?.completed)
        )

        if (!requestedScene) {
          return {
            name: 'quest-scene',
            params: {
              questId,
              sceneSlug: getQuestThreeSceneSlug(accessibleSceneOrder)
            },
            query: to.query
          }
        }

        if (!hasTeacherPreviewAccess && !record?.completed && requestedScene.order > accessibleSceneOrder) {
          return {
            name: 'quest-scene',
            params: {
              questId,
              sceneSlug: getQuestThreeSceneSlug(accessibleSceneOrder)
            },
            query: to.query
          }
        }
      } else if (to.name === 'quest-scene') {
        return { name: 'not-found' }
      }
    }

    if (
      to.name === 'end-quest' &&
      !hasTeacherPreviewAccess &&
      !progressStore.isEndQuestUnlocked &&
      !progressStore.hasPassedJourney
    ) {
      return { name: 'dashboard' }
    }

    return true
  })

  return router
}
