import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

// Auth views
import Login from '../views/auth/Login.vue'
import Register from '../views/auth/Register.vue'

// Lazy-loaded role views
const DonorDashboard = () => import('../views/donor/Dashboard.vue')
const DonorProfile = () => import('../views/donor/Profile.vue')
const DonorHistory = () => import('../views/donor/History.vue')

const HospitalDashboard = () => import('../views/hospital/Dashboard.vue')
const HospitalRequests = () => import('../views/hospital/Requests.vue')
const HospitalInventory = () => import('../views/hospital/Inventory.vue')
const HospitalProfile = () => import('../views/hospital/Profile.vue')
const RequestMatches = () => import('../views/hospital/RequestMatches.vue')

const AdminDashboard = () => import('../views/admin/Dashboard.vue')
const AdminUsers = () => import('../views/admin/Users.vue')
const AdminReports = () => import('../views/admin/Reports.vue')

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { layout: 'auth', guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { layout: 'auth', guest: true }
  },
  // Donor routes
  {
    path: '/donor',
    meta: { role: 'donor' },
    children: [
      { path: '', name: 'DonorDashboard', component: DonorDashboard },
      { path: 'profile', name: 'DonorProfile', component: DonorProfile },
      { path: 'history', name: 'DonorHistory', component: DonorHistory }
    ]
  },
  // Hospital routes
  {
    path: '/hospital',
    meta: { role: 'hospital' },
    children: [
      { path: '', name: 'HospitalDashboard', component: HospitalDashboard },
      { path: 'requests', name: 'HospitalRequests', component: HospitalRequests },
      { path: 'inventory', name: 'HospitalInventory', component: HospitalInventory },
      { path: 'profile', name: 'HospitalProfile', component: HospitalProfile },
      { path: 'requests/:id/matches', name: 'RequestMatches', component: RequestMatches }
    ]
  },
  // Admin routes
  {
    path: '/admin',
    meta: { role: 'admin' },
    children: [
      { path: '', name: 'AdminDashboard', component: AdminDashboard },
      { path: 'users', name: 'AdminUsers', component: AdminUsers },
      { path: 'reports', name: 'AdminReports', component: AdminReports }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Log all router.push and router.replace calls
const originalPush = router.push
router.push = function(location) {
  console.log('🔵 router.push called with:', location)
  return originalPush.call(this, location)
}
const originalReplace = router.replace
router.replace = function(location) {
  console.log('🟠 router.replace called with:', location)
  return originalReplace.call(this, location)
}

// Navigation guard with safe redirects
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const requiredRole = to.meta.role
  const isGuestPage = to.meta.guest
  const userRole = authStore.role  // <-- use authStore.role directly

  console.log('=== Navigation Guard ===')
  console.log('To path:', to.path)
  console.log('From path:', from.path)
  console.log('isAuthenticated:', authStore.isAuthenticated)
  console.log('userRole:', userRole)
  console.log('requiredRole:', requiredRole)

  // Handle authenticated users trying to access guest pages
  if (isGuestPage && authStore.isAuthenticated) {
    if (userRole) {
      console.log(`→ Authenticated on guest page, redirecting to /${userRole}`)
      next(`/${userRole}`)
    } else {
      console.log('→ Authenticated but role undefined, redirecting to login')
      next('/login')
    }
    return
  }

  // Protected routes require authentication and correct role
  if (requiredRole) {
    if (!authStore.isAuthenticated) {
      console.log('→ Not authenticated, redirect to login')
      next('/login')
    } else if (userRole !== requiredRole) {
      if (userRole) {
        console.log(`→ Role mismatch, redirecting to /${userRole}`)
        next(`/${userRole}`)
      } else {
        console.log('→ Role undefined, redirecting to login')
        next('/login')
      }
    } else {
      console.log('→ Access granted')
      next()
    }
    return
  }

  // Default: allow access
  console.log('→ No restrictions, proceed')
  next()
})

export default router