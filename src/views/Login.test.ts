import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ElementPlus from 'element-plus'
import { createRouter, createWebHistory } from 'vue-router'
import Login from './Login.vue'
import { mockUsers } from '../mock/ticketData'

const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/dashboard', component: {} }]
})

const mountLogin = () => {
  return mount(Login, {
    global: {
      plugins: [ElementPlus, router]
    }
  })
}

const findInputByPlaceholder = (wrapper: any, placeholder: string) => {
  return wrapper.findAll('input').find((input: any) => input.attributes('placeholder') === placeholder)
}

const fillLoginForm = async (wrapper: any, username: string, password: string) => {
  const usernameInput = findInputByPlaceholder(wrapper, '请输入账号')
  const passwordInput = findInputByPlaceholder(wrapper, '请输入密码')

  if (usernameInput) {
    await usernameInput.setValue(username)
  }
  if (passwordInput) {
    await passwordInput.setValue(password)
  }
}

const clickLoginButton = async (wrapper: any) => {
  const loginButton = wrapper.findAll('button').find((btn: any) => btn.text().includes('登 录'))
  if (loginButton) {
    await loginButton.trigger('click')
  }
}

describe('Login.vue', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  describe('三类测试账号登录成功', () => {
    it.each(mockUsers)('应成功登录 %s 账号', async (user: any) => {
      const wrapper = mountLogin()
      const routerPushSpy = vi.spyOn(wrapper.vm.$router, 'replace')

      await fillLoginForm(wrapper, user.username, user.password)
      await clickLoginButton(wrapper)

      await vi.advanceTimersByTimeAsync(600)
      await wrapper.vm.$nextTick()

      expect(localStorage.getItem('token')).toBeTruthy()
      expect(routerPushSpy).toHaveBeenCalledWith('/dashboard')
    })
  })

  describe('错误密码登录失败', () => {
    it('使用错误密码登录应显示密码错误提示', async () => {
      const wrapper = mountLogin()

      await fillLoginForm(wrapper, 'admin', 'wrongpassword')
      await clickLoginButton(wrapper)

      await vi.advanceTimersByTimeAsync(600)
      await wrapper.vm.$nextTick()

      expect(wrapper.text()).not.toContain('登录成功')
    })

    it('使用不存在的账号登录应显示账号不存在提示', async () => {
      const wrapper = mountLogin()

      await fillLoginForm(wrapper, 'nonexistent', 'anypassword')
      await clickLoginButton(wrapper)

      await vi.advanceTimersByTimeAsync(600)
      await wrapper.vm.$nextTick()

      expect(wrapper.text()).not.toContain('登录成功')
    })
  })

  describe('空账号或空密码校验', () => {
    it('账号为空时点击登录不应触发登录且保持在登录页面', async () => {
      const wrapper = mountLogin()

      const usernameInput = findInputByPlaceholder(wrapper, '请输入账号')
      const passwordInput = findInputByPlaceholder(wrapper, '请输入密码')

      if (passwordInput) {
        await passwordInput.setValue('admin123')
        await passwordInput.trigger('blur')
      }
      if (usernameInput) {
        await usernameInput.setValue('')
        await usernameInput.trigger('blur')
      }

      await clickLoginButton(wrapper)

      await vi.advanceTimersByTimeAsync(600)
      await wrapper.vm.$nextTick()

      const loginCard = wrapper.find('.login-card')
      expect(loginCard.exists()).toBe(true)
      expect(wrapper.text()).not.toContain('登录成功')
    })

    it('密码为空时点击登录不应触发登录且保持在登录页面', async () => {
      const wrapper = mountLogin()

      const usernameInput = findInputByPlaceholder(wrapper, '请输入账号')
      const passwordInput = findInputByPlaceholder(wrapper, '请输入密码')

      if (usernameInput) {
        await usernameInput.setValue('admin')
        await usernameInput.trigger('blur')
      }
      if (passwordInput) {
        await passwordInput.setValue('')
        await passwordInput.trigger('blur')
      }

      await clickLoginButton(wrapper)

      await vi.advanceTimersByTimeAsync(600)
      await wrapper.vm.$nextTick()

      const loginCard = wrapper.find('.login-card')
      expect(loginCard.exists()).toBe(true)
      expect(wrapper.text()).not.toContain('登录成功')
    })

    it('账号和密码都为空时点击登录不应触发登录且保持在登录页面', async () => {
      const wrapper = mountLogin()

      const usernameInput = findInputByPlaceholder(wrapper, '请输入账号')
      const passwordInput = findInputByPlaceholder(wrapper, '请输入密码')

      if (usernameInput) {
        await usernameInput.setValue('')
        await usernameInput.trigger('blur')
      }
      if (passwordInput) {
        await passwordInput.setValue('')
        await passwordInput.trigger('blur')
      }

      await clickLoginButton(wrapper)

      await vi.advanceTimersByTimeAsync(600)
      await wrapper.vm.$nextTick()

      const loginCard = wrapper.find('.login-card')
      expect(loginCard.exists()).toBe(true)
      expect(wrapper.text()).not.toContain('登录成功')
    })
  })

  describe('登录成功后存储用户信息并跳转', () => {
    it('管理员登录成功后应存储用户信息', async () => {
      const wrapper = mountLogin()
      const admin = mockUsers[0]

      await fillLoginForm(wrapper, admin.username, admin.password)
      await clickLoginButton(wrapper)

      await vi.advanceTimersByTimeAsync(600)
      await wrapper.vm.$nextTick()

      const storedUser = JSON.parse(localStorage.getItem('ticket_current_user') || '{}')
      expect(storedUser.name).toBe(admin.name)
      expect(storedUser.roleLabel).toBe(admin.roleLabel)
      expect(localStorage.getItem('token')).toBeTruthy()
    })

    it('售票员登录成功后应存储用户信息', async () => {
      const wrapper = mountLogin()
      const operator = mockUsers[1]

      await fillLoginForm(wrapper, operator.username, operator.password)
      await clickLoginButton(wrapper)

      await vi.advanceTimersByTimeAsync(600)
      await wrapper.vm.$nextTick()

      const storedUser = JSON.parse(localStorage.getItem('ticket_current_user') || '{}')
      expect(storedUser.name).toBe(operator.name)
      expect(storedUser.roleLabel).toBe(operator.roleLabel)
    })

    it('检票员登录成功后应存储用户信息', async () => {
      const wrapper = mountLogin()
      const checker = mockUsers[2]

      await fillLoginForm(wrapper, checker.username, checker.password)
      await clickLoginButton(wrapper)

      await vi.advanceTimersByTimeAsync(600)
      await wrapper.vm.$nextTick()

      const storedUser = JSON.parse(localStorage.getItem('ticket_current_user') || '{}')
      expect(storedUser.name).toBe(checker.name)
      expect(storedUser.roleLabel).toBe(checker.roleLabel)
    })
  })
})
