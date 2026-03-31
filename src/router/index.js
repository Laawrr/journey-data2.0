import { createRouter, createWebHistory } from 'vue-router'
import AdminCertificatesView from '@/views/AdminCertificatesView.vue'
import AdminDashboardView from '@/views/AdminDashboardView.vue'
import AdminLayout from '@/views/AdminLayout.vue'
import AdminLeaderboardView from '@/views/AdminLeaderboardView.vue'
import AdminReportsView from '@/views/AdminReportsView.vue'
import AdminStudentDetailView from '@/views/AdminStudentDetailView.vue'
import AdminStudentsView from '@/views/AdminStudentsView.vue'
import CertificateView from '@/views/CertificateView.vue'
import DashboardView from '@/views/DashboardView.vue'
import EndQuestView from '@/views/EndQuestView.vue'
import IntroStoryView from '@/views/IntroStoryView.vue'
import LoginView from '@/views/LoginView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import QuestView from '@/views/QuestView.vue'
import SignupView from '@/views/SignupView.vue'
import SummaryView from '@/views/SummaryView.vue'
import {
  getQuestThreeAccessibleSceneOrder,
  getQuestThreeSceneBySlug,
  getQuestThreeSceneSlug
} from '@/data/questThreeLesson'
import { hasSeenIntro, resolvePostAuthRoute } from '@/services/introState'
import { resolveDefaultRouteForUser } from '@/services/roles'
import { useAuthStore } from '@/stores/auth'
import { useProgressStore } from '@/stores/progress'
import { getQuestById } from '@/services/questCatalog'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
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
      studentOnly: true
    }
  },
  {
    path: '/intro',
    name: 'intro',
    component: IntroStoryView,
    meta: {
      requiresAuth: true,
      studentOnly: true,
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
      studentOnly: true
    }
  },
  {
    path: '/quests/:questId/:sceneSlug',
    name: 'quest-scene',
    component: QuestView,
    props: true,
    meta: {
      requiresAuth: true,
      studentOnly: true
    }
  },
  {
    path: '/end-quest',
    name: 'end-quest',
    component: EndQuestView,
    meta: {
      requiresAuth: true,
      studentOnly: true
    }
  },
  {
    path: '/summary',
    name: 'summary',
    component: SummaryView,
    meta: {
      requiresAuth: true,
      studentOnly: true
    }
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
        path: 'certificates',
        name: 'admin-certificates',
        component: AdminCertificatesView
      },
      {
        path: 'certificates/:id',
        name: 'admin-certificate',
        component: CertificateView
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

    if (!authStore.sessionRestored) {
      await authStore.restoreSession()

      if (authStore.user && !authStore.isTeacher && !progressStore.loadedEmail) {
        await progressStore.loadUserProgress(authStore.user)
      }
    }

    if (to.meta.guestOnly && authStore.isAuthenticated) {
      const redirectPath = typeof to.query.redirect === 'string' ? to.query.redirect : '/dashboard'
      return resolvePostAuthRoute(authStore.user, progressStore.progress, redirectPath)
    }

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
      return {
        name: 'login',
        query: {
          redirect: to.fullPath
        }
      }
    }

    if (to.meta.requiresAdmin && !authStore.isTeacher) {
      return resolveDefaultRouteForUser(authStore.user)
    }

    if (to.meta.studentOnly && authStore.isTeacher) {
      return resolveDefaultRouteForUser(authStore.user)
    }

    if (to.meta.studentOnly && to.name !== 'intro' && !hasSeenIntro(progressStore.progress)) {
      return resolvePostAuthRoute(authStore.user, progressStore.progress, to.fullPath)
    }

    if (to.name === 'quest' || to.name === 'quest-scene') {
      const questId = String(to.params.questId)
      const quest = getQuestById(questId)

      if (!quest || quest.type !== 'quest') {
        return { name: 'not-found' }
      }

      if (!progressStore.isQuestUnlocked(questId)) {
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

        if (!record?.completed && requestedScene.order > accessibleSceneOrder) {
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

    if (to.name === 'end-quest' && !progressStore.isEndQuestUnlocked) {
      return { name: 'dashboard' }
    }

    if (to.name === 'summary' && !progressStore.hasPassedJourney) {
      return { name: 'dashboard' }
    }

    return true
  })

  return router
}
