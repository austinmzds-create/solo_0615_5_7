<template>
  <div class="reservations">
    <el-row :gutter="20">
      <el-col :span="10">
        <el-card shadow="hover">
          <template #header>
            <div class="panel-title">
              <el-icon :size="18" color="#3b82f6"><Calendar /></el-icon>
              <span>新增预约</span>
            </div>
          </template>
          <el-form
            ref="formRef"
            :model="formData"
            :rules="formRules"
            label-width="90px"
            label-position="right"
          >
            <el-form-item label="游客姓名" prop="visitorName">
              <el-input v-model="formData.visitorName" placeholder="请输入游客姓名" />
            </el-form-item>
            <el-form-item label="联系电话" prop="visitorPhone">
              <el-input v-model="formData.visitorPhone" placeholder="请输入手机号" maxlength="11" />
            </el-form-item>
            <el-form-item label="选择票种" prop="ticketTypeId">
              <el-select v-model="formData.ticketTypeId" placeholder="请选择票种" style="width: 100%">
                <el-option
                  v-for="t in availableTickets"
                  :key="t.id"
                  :label="`${t.name} - ¥${t.price}`"
                  :value="t.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="游玩日期" prop="visitDate">
              <el-date-picker
                v-model="formData.visitDate"
                type="date"
                placeholder="选择游玩日期"
                value-format="YYYY-MM-DD"
                :disabled-date="disabledDate"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item label="预约人数" prop="quantity">
              <el-input-number
                v-model="formData.quantity"
                :min="1"
                :max="20"
                style="width: 100%"
                controls-position="right"
              />
            </el-form-item>
            <el-alert
              v-if="selectedTicket"
              type="info"
              :closable="false"
              style="margin-bottom: 0"
            >
              <template #title>
                预约票种：<strong>{{ selectedTicket.name }}</strong>
                ，景区：<strong>{{ selectedTicket.scenicSpot }}</strong>
                <br />
                预计费用：<strong style="color: #dc2626">¥{{ (formData.quantity * selectedTicket.price).toLocaleString() }}</strong>
              </template>
            </el-alert>
            <el-form-item style="margin-top: 20px; margin-bottom: 0">
              <el-button type="primary" size="large" style="width: 100%" @click="submitForm" :icon="Plus">
                提交预约
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :span="14">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <div class="header-left">
                <el-input
                  v-model="searchKeyword"
                  placeholder="搜索预约号/姓名/手机号"
                  style="width: 240px; margin-right: 12px"
                  clearable
                  :prefix-icon="Search"
                />
                <el-select v-model="filterStatus" placeholder="预约状态" style="width: 130px; margin-right: 12px" clearable>
                  <el-option label="待确认" value="pending" />
                  <el-option label="已确认" value="confirmed" />
                  <el-option label="已取消" value="cancelled" />
                </el-select>
                <el-date-picker
                  v-model="filterDate"
                  type="date"
                  placeholder="游玩日期"
                  value-format="YYYY-MM-DD"
                  style="width: 150px"
                />
              </div>
              <div class="header-right">
                <el-tag type="warning" effect="light" style="margin-right: 8px">
                  待确认 {{ pendingCount }} 人
                </el-tag>
                <el-tag type="success" effect="light">
                  今日预约 {{ todayCount }} 人
                </el-tag>
              </div>
            </div>
          </template>

          <el-table :data="filteredList" stripe style="width: 100%">
            <el-table-column prop="id" label="预约号" width="180" show-overflow-tooltip />
            <el-table-column prop="visitorName" label="游客" width="80" />
            <el-table-column prop="visitorPhone" label="手机号" width="120" />
            <el-table-column prop="ticketTypeName" label="票种" min-width="120" />
            <el-table-column prop="visitDate" label="游玩日期" width="110">
              <template #default="{ row }">
                <el-tag :type="isToday(row.visitDate) ? 'success' : 'info'" size="small" effect="light">
                  {{ row.visitDate }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="人数" width="70" align="center" />
            <el-table-column label="状态" width="100" align="center">
              <template #default="{ row }">
                <el-tag
                  :type="getStatusType(row.status)"
                  size="small"
                >
                  {{ getStatusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="预约时间" width="160" />
            <el-table-column label="操作" width="180" fixed="right" align="center">
              <template #default="{ row }">
                <el-button
                  v-if="row.status === 'pending'"
                  type="success"
                  link
                  @click="handleConfirm(row)"
                >确认</el-button>
                <el-button
                  v-if="row.status === 'pending' || row.status === 'confirmed'"
                  type="warning"
                  link
                  @click="handleCancel(row)"
                >取消</el-button>
                <el-button
                  v-if="row.status === 'confirmed'"
                  type="primary"
                  link
                  @click="handleConvert(row)"
                >转订单</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Calendar, Search, Plus } from '@element-plus/icons-vue'
import {
  ticketStore,
  reservationStore,
  orderStore,
  todayStr,
  isToday,
  type Reservation
} from '../mock/ticketData'

const searchKeyword = ref('')
const filterStatus = ref('')
const filterDate = ref('')

const availableTickets = computed(() => ticketStore.all().filter(t => t.status === 'on'))
const pendingCount = computed(() =>
  reservationStore.all()
    .filter(r => r.status === 'pending')
    .reduce((s, r) => s + r.quantity, 0)
)
const todayCount = computed(() =>
  reservationStore.all()
    .filter(r => r.visitDate === todayStr() && r.status !== 'cancelled' && r.status !== 'converted')
    .reduce((s, r) => s + r.quantity, 0)
)

const filteredList = computed(() => {
  let list = [...reservationStore.all()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    list = list.filter(r =>
      r.id.toLowerCase().includes(kw) ||
      r.visitorName.toLowerCase().includes(kw) ||
      r.visitorPhone.includes(kw)
    )
  }
  if (filterStatus.value) {
    list = list.filter(r => r.status === filterStatus.value)
  }
  if (filterDate.value) {
    list = list.filter(r => r.visitDate === filterDate.value)
  }
  return list
})

const formRef = ref<FormInstance>()
const formData = reactive({
  visitorName: '',
  visitorPhone: '',
  ticketTypeId: '',
  visitDate: '',
  quantity: 1
})

const formRules: FormRules = {
  visitorName: [{ required: true, message: '请输入游客姓名', trigger: 'blur' }],
  visitorPhone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  ticketTypeId: [{ required: true, message: '请选择票种', trigger: 'change' }],
  visitDate: [{ required: true, message: '请选择游玩日期', trigger: 'change' }],
  quantity: [{ required: true, message: '请输入人数', trigger: 'blur' }]
}

const selectedTicket = computed(() =>
  availableTickets.value.find(t => t.id === formData.ticketTypeId)
)

function getStatusType(status: string) {
  switch (status) {
    case 'pending': return 'warning'
    case 'confirmed': return 'success'
    case 'converted': return 'primary'
    case 'cancelled': return 'info'
    default: return 'info'
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case 'pending': return '待确认'
    case 'confirmed': return '已确认'
    case 'converted': return '已转单'
    case 'cancelled': return '已取消'
    default: return status
  }
}

function disabledDate(date: Date) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date.getTime() < today.getTime()
}

async function submitForm() {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (!valid) return
    const ticket = selectedTicket.value
    if (!ticket) {
      ElMessage.error('请选择有效的票种')
      return
    }
    reservationStore.create({
      ticketTypeId: ticket.id,
      ticketTypeName: ticket.name,
      scenicSpot: ticket.scenicSpot,
      visitorName: formData.visitorName,
      visitorPhone: formData.visitorPhone,
      visitDate: formData.visitDate,
      quantity: formData.quantity
    })
    ElMessage.success('预约提交成功，待确认')
    formData.visitorName = ''
    formData.visitorPhone = ''
    formData.ticketTypeId = ''
    formData.visitDate = ''
    formData.quantity = 1
  })
}

function handleConfirm(row: Reservation) {
  ElMessageBox.confirm(`确定确认预约「${row.id}」？`, '确认预约', {
    type: 'success',
    confirmButtonText: '确认',
    cancelButtonText: '取消'
  })
    .then(() => {
      reservationStore.confirm(row.id)
      ElMessage.success('预约已确认')
    })
    .catch(() => {})
}

function handleCancel(row: Reservation) {
  ElMessageBox.confirm(`确定取消预约「${row.id}」？`, '取消预约', {
    type: 'warning',
    confirmButtonText: '取消预约',
    cancelButtonText: '保留'
  })
    .then(() => {
      reservationStore.cancel(row.id)
      ElMessage.success('预约已取消')
    })
    .catch(() => {})
}

function handleConvert(row: Reservation) {
  if (row.status !== 'confirmed') {
    ElMessage.warning('该预约不可转单')
    return
  }
  const ticket = ticketStore.all().find(t => t.id === row.ticketTypeId)
  const price = ticket ? ticket.price : 0
  ElMessageBox.confirm(
    `将预约「${row.id}」转为售票订单？\n游客：${row.visitorName}，人数：${row.quantity}，预计金额 ¥${(price * row.quantity).toLocaleString()}`,
    '转售票订单',
    { type: 'info', confirmButtonText: '确认转换', cancelButtonText: '取消' }
  )
    .then(() => {
      const converted = reservationStore.convert(row.id)
      if (!converted) {
        ElMessage.error('转单失败，该预约状态已变更')
        return
      }
      orderStore.create({
        ticketTypeId: row.ticketTypeId,
        ticketTypeName: row.ticketTypeName,
        scenicSpot: row.scenicSpot,
        visitorName: row.visitorName,
        visitorPhone: row.visitorPhone,
        idCard: '预约转单-' + row.id,
        quantity: row.quantity,
        totalPrice: price * row.quantity
      })
      if (ticket) {
        ticketStore.update(ticket.id, { stock: ticket.stock - row.quantity })
      }
      ElMessage.success('已转为售票订单，请在订单核销中处理')
    })
    .catch(() => {})
}
</script>

<style scoped>
.reservations {
  min-width: 0;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #111827;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.header-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0;
}

.header-right {
  display: flex;
  align-items: center;
}
</style>
