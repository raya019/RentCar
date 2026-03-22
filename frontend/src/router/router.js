import { useSession } from '@/stores/publicStore'
import { useUser } from '@/stores/authStore'
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/user/Home.vue'),
  },

  {
    path: '/login',
    name: 'login',
    component: () => import('../views/Login.vue'),
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../views/Register.vue'),
  },

  {
    path: '/payment/callback',
    name: 'payment-callback',
    component: () => import('../views/PaymentCallback.vue'),
  },

  {
    path: '/detail/:id',
    name: 'detail',
    component: () => import('../views/user/Detail.vue'),
  },

  {
    path: '/rent/:id',
    name: 'rent',
    component: () => import('../views/user/Rent.vue'),
    meta: { requiresAuth: true, role: 'user' },
  },

  {
    path: '/profile',
    name: 'profile',
    component: () => import('../views/user/Profile.vue'),
    meta: { requiresAuth: true, role: 'user' },
  },

  {
    path: '/history',
    name: 'history',
    component: () => import('../views/user/History.vue'),
    meta: { requiresAuth: true, role: 'user' },
  },

  {
    path: '/admin',
    name: 'admin',
    component: () => import('../layout/AdminLayout.vue'),
    meta: { requiresAuth: true, role: 'admin' },
    children: [
      {
        path: '',
        name: 'adminHome',
        component: () => import('../views/admin/AdminHome.vue'),
      },
      {
        path: 'create',
        name: 'create',
        component: () => import('../views/admin/CreateCar.vue'),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    return { top: 0 }
  },
})

router.beforeEach(async (to, from, next) => {
  const session = useSession()
  const user = useUser()

  if (session.isAuth && (to.name === 'login' || to.name === 'register')) {
    console.log('sudah login')

    if (session.role === 'admin') {
      return { name: 'adminHome' }
    } else {
      return next({ name: 'home' })
    }
  }

  if (to.meta.requiresAuth && !session.isAuth) {
    return next({ name: 'login' })
  }

  if (session.isAuth && !session.user) {
    try {
      await user.getUserCurrent()
    } catch (err) {
      user.onLogout()
      session.setToken(null)
      return next({ name: 'login' })
    }
  }

  if (to.meta.role && session.role !== to.meta.role) {
    if (session.role === 'admin') {
      return next({ name: 'adminHome' })
    } else {
      return next({ name: 'home' })
    }
  }

  next()
})

export default router
