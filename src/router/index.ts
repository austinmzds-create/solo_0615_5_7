import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('../layouts/WorkbenchLayout.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('../views/Dashboard.vue'),
          meta: { title: '工作台首页', icon: 'DataBoard' }
        },
        {
          path: 'ticket-types',
          name: 'TicketTypes',
          component: () => import('../views/TicketTypes.vue'),
          meta: { title: '景区票种', icon: 'Ticket' }
        },
        {
          path: 'order-verify',
          name: 'OrderVerify',
          component: () => import('../views/OrderVerify.vue'),
          meta: { title: '订单核销', icon: 'CircleCheck' }
        },
        {
          path: 'reservations',
          name: 'Reservations',
          component: () => import('../views/Reservations.vue'),
          meta: { title: '游客预约', icon: 'Calendar' }
        }
      ]
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/Login.vue')
    }
  ]
})

router.beforeEach((to, _from, next) => {
  if (to.path === '/login') {
    next()
  } else {
    const token = localStorage.getItem('token')
    if (!token) {
      next('/login')
    } else {
      next()
    }
  }
})

export default router
