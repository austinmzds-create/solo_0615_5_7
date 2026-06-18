<template>
  <div class="order-verify">
    <el-row :gutter="20">
      <el-col :span="10">
        <el-card shadow="hover" class="verify-panel">
          <template #header>
            <div class="panel-title">
              <el-icon :size="18" color="#22c55e"><DataLine /></el-icon>
              <span>订单核销</span>
            </div>
          </template>
          <div class="verify-box">
            <el-input
              v-model="verifyInput"
              placeholder="请输入或扫码订单号"
              size="large"
              clearable
              :prefix-icon="Search"
              @keyup.enter="doSearch"
            >
              <template #append>
                <el-button @click="doSearch" :icon="Search">查询</el-button>
              </template>
            </el-input>

            <div class="quick-tips">
              <div class="tips-title">快捷操作：</div>
              <div class="tips-content">
                <el-tag
                  v-for="o in pendingOrders.slice(0, 3)"
                  :key="o.id"
                  class="quick-tag"
                  type="warning"
                  effect="light"
                  @click="quickVerify(o.id)"
                >
                  {{ o.id.slice(-6) }}
                </el-tag>
              </div>
            </div>

            <div v-if="searchedOrder" class="order-card">
              <div class="order-card-header">
                <div>
                  <div class="order-id">{{ searchedOrder.id }}</div>
                  <div class="order-time">{{ searchedOrder.createdAt }}</div>
                </div>
                <el-tag
                  :type="searchedOrder.status === 'pending' ? 'warning' : searchedOrder.status === 'used' ? 'success' : 'info'"
                  size="large"
                  effect="dark"
                >
                  {{ searchedOrder.status === 'pending' ? '待核销' : searchedOrder.status === 'used' ? '已核销' : '已退款' }}
                </el-tag>
              </div>
              <el-descriptions :column="2" border size="small" style="margin-top: 12px">
                <el-descriptions-item label="票种">{{ searchedOrder.ticketTypeName }}</el-descriptions-item>
                <el-descriptions-item label="景区">{{ searchedOrder.scenicSpot }}</el-descriptions-item>
                <el-descriptions-item label="游客姓名">{{ searchedOrder.visitorName }}</el-descriptions-item>
                <el-descriptions-item label="联系电话">{{ searchedOrder.visitorPhone }}</el-descriptions-item>
                <el-descriptions-item label="身份证号">{{ searchedOrder.idCard }}</el-descriptions-item>
                <el-descriptions-item label="购票数量">
                  <span style="font-weight: 600">{{ searchedOrder.quantity }} 张</span>
                </el-descriptions-item>
                <el-descriptions-item label="订单金额" :span="2">
                  <span style="color: #dc2626; font-size: 16px; font-weight: 700">
                    ¥{{ searchedOrder.totalPrice.toLocaleString() }}
                  </span>
                </el-descriptions-item>
                <el-descriptions-item v-if="searchedOrder.usedAt" label="核销时间" :span="2">
                  {{ searchedOrder.usedAt }}
                </el-descriptions-item>
              </el-descriptions>
              <div class="verify-actions">
                <el-button
                  v-if="searchedOrder.status === 'pending'"
                  type="success"
                  size="large"
                  style="flex: 1"
                  @click="doVerify"
                >
                  <el-icon style="margin-right: 6px"><CircleCheck /></el-icon>
                  确认核销
                </el-button>
                <el-button
                  v-if="searchedOrder.status !== 'refunded'"
                  type="danger"
                  size="large"
                  style="flex: 1"
                  @click="doRefund"
                >
                  <el-icon style="margin-right: 6px"><RefreshLeft /></el-icon>
                  退款处理
                </el-button>
              </div>
            </div>
            <el-empty
              v-else-if="verifyInput && !searchedOrder"
              description="未找到该订单，请检查订单号是否正确"
              :image-size="100"
            />
            <el-empty
              v-else
              description="请输入订单号进行核销"
              :image-size="100"
            />
          </div>
        </el-card>
      </el-col>

      <el-col :span="14">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <div class="header-left">
                <el-input
                  v-model="searchKeyword"
                  placeholder="搜索订单号/姓名/手机号"
                  style="width: 240px; margin-right: 12px"
                  clearable
                  :prefix-icon="Search"
                />
                <el-select v-model="filterStatus" placeholder="订单状态" style="width: 140px" clearable>
                  <el-option label="待核销" value="pending" />
                  <el-option label="已核销" value="used" />
                  <el-option label="已退款" value="refunded" />
                </el-select>
              </div>
              <div class="header-right">
                <el-tag type="warning" effect="light" style="margin-right: 8px">
                  待核销 {{ pendingCount }} 张
                </el-tag>
                <el-tag type="success" effect="light">
                  今日已核销 {{ todayVerifiedCount }} 张
                </el-tag>
              </div>
            </div>
          </template>

          <el-table :data="filteredOrders" stripe style="width: 100%">
            <el-table-column prop="id" label="订单号" width="180" show-overflow-tooltip />
            <el-table-column prop="ticketTypeName" label="票种" min-width="120" />
            <el-table-column prop="visitorName" label="游客" width="80" />
            <el-table-column prop="visitorPhone" label="手机号" width="120" />
            <el-table-column prop="quantity" label="数量" width="80" align="center" />
            <el-table-column prop="totalPrice" label="金额" width="110" align="right">
              <template #default="{ row }">
                <span style="color: #dc2626; font-weight: 600">¥{{ row.totalPrice.toLocaleString() }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100" align="center">
              <template #default="{ row }">
                <el-tag
                  :type="row.status === 'pending' ? 'warning' : row.status === 'used' ? 'success' : 'info'"
                  size="small"
                >
                  {{ row.status === 'pending' ? '待核销' : row.status === 'used' ? '已核销' : '已退款' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="下单时间" width="160" />
            <el-table-column label="操作" width="140" fixed="right" align="center">
              <template #default="{ row }">
                <el-button
                  v-if="row.status === 'pending'"
                  type="success"
                  link
                  @click="handleVerify(row)"
                >核销</el-button>
                <el-button
                  v-if="row.status !== 'refunded'"
                  type="danger"
                  link
                  @click="handleRefund(row)"
                >退款</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search,
  DataLine,
  CircleCheck,
  RefreshLeft
} from '@element-plus/icons-vue'
import {
  orderStore,
  isToday,
  type Order
} from '../mock/ticketData'

const verifyInput = ref('')
const searchedOrder = ref<Order | null>(null)
const searchKeyword = ref('')
const filterStatus = ref('')

const pendingOrders = computed(() => orderStore.all().filter(o => o.status === 'pending'))
const pendingCount = computed(() => pendingOrders.value.reduce((s, o) => s + o.quantity, 0))
const todayVerifiedCount = computed(() =>
  orderStore.all()
    .filter(o => o.usedAt && isToday(o.usedAt))
    .reduce((s, o) => s + o.quantity, 0)
)

const filteredOrders = computed(() => {
  let list = [...orderStore.all()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    list = list.filter(o =>
      o.id.toLowerCase().includes(kw) ||
      o.visitorName.toLowerCase().includes(kw) ||
      o.visitorPhone.includes(kw)
    )
  }
  if (filterStatus.value) {
    list = list.filter(o => o.status === filterStatus.value)
  }
  return list
})

function doSearch() {
  if (!verifyInput.value.trim()) {
    ElMessage.warning('请输入订单号')
    return
  }
  const id = verifyInput.value.trim()
  searchedOrder.value = orderStore.all().find(o => o.id === id) || null
  if (!searchedOrder.value) {
    ElMessage.error('未找到该订单')
  }
}

function quickVerify(id: string) {
  verifyInput.value = id
  doSearch()
}

function doVerify() {
  if (!searchedOrder.value) return
  ElMessageBox.confirm(
    `确定核销订单「${searchedOrder.value.id}」的 ${searchedOrder.value.quantity} 张票？`,
    '核销确认',
    { type: 'warning', confirmButtonText: '确认核销', cancelButtonText: '取消' }
  )
    .then(() => {
      const result = orderStore.verify(searchedOrder.value!.id)
      if (result) {
        searchedOrder.value = result
        ElMessage.success(`核销成功！已核销 ${result.quantity} 张`)
      }
    })
    .catch(() => {})
}

function doRefund() {
  if (!searchedOrder.value) return
  ElMessageBox.confirm(
    `确定对订单「${searchedOrder.value.id}」进行退款？退款金额 ¥${searchedOrder.value.totalPrice.toLocaleString()}`,
    '退款确认',
    { type: 'warning', confirmButtonText: '确认退款', cancelButtonText: '取消' }
  )
    .then(() => {
      const result = orderStore.refund(searchedOrder.value!.id)
      if (result) {
        searchedOrder.value = result
        ElMessage.success('退款成功')
      }
    })
    .catch(() => {})
}

function handleVerify(row: Order) {
  verifyInput.value = row.id
  searchedOrder.value = row
  doVerify()
}

function handleRefund(row: Order) {
  ElMessageBox.confirm(
    `确定对订单「${row.id}」进行退款？退款金额 ¥${row.totalPrice.toLocaleString()}`,
    '退款确认',
    { type: 'warning', confirmButtonText: '确认退款', cancelButtonText: '取消' }
  )
    .then(() => {
      orderStore.refund(row.id)
      ElMessage.success('退款成功')
    })
    .catch(() => {})
}
</script>

<style scoped>
.order-verify {
  min-width: 0;
}

.verify-panel {
  position: sticky;
  top: 0;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #111827;
}

.verify-box {
  padding: 8px 0;
}

.quick-tips {
  margin: 16px 0;
  padding: 12px 16px;
  background: #f0fdf4;
  border-radius: 8px;
  border: 1px solid #bbf7d0;
}

.tips-title {
  font-size: 13px;
  color: #166534;
  margin-bottom: 8px;
  font-weight: 500;
}

.tips-content {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.quick-tag {
  cursor: pointer;
  transition: all 0.2s;
}

.quick-tag:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);
}

.order-card {
  padding: 16px;
  background: #fafafa;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
}

.order-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.order-id {
  font-size: 16px;
  font-weight: 700;
  color: #111827;
}

.order-time {
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
}

.verify-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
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
}

.header-right {
  display: flex;
  align-items: center;
}
</style>
