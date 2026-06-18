<template>
  <div class="dashboard">
    <el-row :gutter="20" class="stat-cards">
      <el-col :span="6">
        <el-card class="stat-card stat-sales" shadow="hover">
          <div class="stat-icon">
            <el-icon :size="36"><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">今日售票</div>
            <div class="stat-value">{{ stats.todaySalesCount.value }} <span class="stat-unit">张</span></div>
            <div class="stat-extra">
              <span>营收 ¥{{ stats.todaySalesAmount.value.toLocaleString() }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card stat-verify" shadow="hover">
          <div class="stat-icon">
            <el-icon :size="36"><CircleCheck /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">待核销</div>
            <div class="stat-value">{{ stats.pendingVerify.value }} <span class="stat-unit">张</span></div>
            <div class="stat-extra">
              <span>今日已核销 {{ stats.todayVerified.value }} 张</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card stat-reserve" shadow="hover">
          <div class="stat-icon">
            <el-icon :size="36"><Calendar /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">今日预约量</div>
            <div class="stat-value">{{ stats.todayReservations.value }} <span class="stat-unit">人</span></div>
            <div class="stat-extra">
              <span>待确认 {{ stats.pendingReservations.value }} 人</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card stat-ticket" shadow="hover">
          <div class="stat-icon">
            <el-icon :size="36"><Ticket /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">在售票种</div>
            <div class="stat-value">{{ onSaleCount }} <span class="stat-unit">种</span></div>
            <div class="stat-extra">
              <span>共 {{ ticketStore.all().length }} 种票</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row v-if="stats.lowStockCount.value > 0" :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card class="low-stock-alert" shadow="hover">
          <div class="low-stock-alert-content">
            <div class="low-stock-alert-icon">
              <el-icon :size="32"><Warning /></el-icon>
            </div>
            <div class="low-stock-alert-info">
              <div class="low-stock-alert-title">
                低库存提醒
                <el-tag type="danger" effect="dark" size="small" class="low-stock-count-tag">
                  {{ stats.lowStockCount.value }} 种票库存不足
                </el-tag>
              </div>
              <div class="low-stock-alert-list">
                <el-tag
                  v-for="ticket in stats.lowStockTickets.value"
                  :key="ticket.id"
                  type="danger"
                  effect="light"
                  size="small"
                  style="margin-right: 8px; margin-bottom: 4px"
                >
                  {{ ticket.name }}（剩余 {{ ticket.stock }} 张）
                </el-tag>
              </div>
            </div>
            <el-button type="danger" @click="router.push('/ticket-types')">
              查看详情
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="14">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">今日售票分布（按票种）</span>
            </div>
          </template>
          <el-table :data="stats.salesByTicketType.value" stripe style="width: 100%">
            <el-table-column prop="name" label="票种名称" min-width="140" />
            <el-table-column prop="count" label="售出数量" width="120" align="center">
              <template #default="{ row }">
                <el-tag type="primary" effect="light">{{ row.count }} 张</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="营收金额" width="140" align="right">
              <template #default="{ row }">
                <span style="color: #16a34a; font-weight: 600">¥{{ row.amount.toLocaleString() }}</span>
              </template>
            </el-table-column>
            <el-table-column label="占比" width="140">
              <template #default="{ row }">
                <el-progress
                  :percentage="totalSalesCount > 0 ? Math.round((row.count / totalSalesCount) * 100) : 0"
                  :stroke-width="12"
                  color="#22c55e"
                />
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="stats.salesByTicketType.value.length === 0" description="今日暂无售票数据" />
        </el-card>
      </el-col>

      <el-col :span="10">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">快捷操作</span>
            </div>
          </template>
          <div class="quick-actions">
            <el-button
              type="primary"
              size="large"
              style="background: #22c55e; border-color: #22c55e"
              @click="router.push('/ticket-types')"
            >
              <el-icon style="margin-right: 6px"><Plus /></el-icon>
              新增票种
            </el-button>
            <el-button
              type="warning"
              size="large"
              @click="router.push('/order-verify')"
            >
              <el-icon style="margin-right: 6px"><Search /></el-icon>
              核销订单
            </el-button>
            <el-button
              type="success"
              size="large"
              @click="router.push('/reservations')"
            >
              <el-icon style="margin-right: 6px"><Calendar /></el-icon>
              预约管理
            </el-button>
            <el-button
              type="info"
              size="large"
              @click="router.push('/ticket-types')"
            >
              <el-icon style="margin-right: 6px"><Setting /></el-icon>
              票种设置
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">最近订单</span>
              <el-button text type="primary" @click="router.push('/order-verify')">查看全部</el-button>
            </div>
          </template>
          <el-table :data="stats.recentOrders.value" size="small">
            <el-table-column prop="id" label="订单号" width="170" show-overflow-tooltip />
            <el-table-column prop="ticketTypeName" label="票种" min-width="100" />
            <el-table-column prop="visitorName" label="游客" width="80" />
            <el-table-column prop="quantity" label="数量" width="70" align="center" />
            <el-table-column label="状态" width="90" align="center">
              <template #default="{ row }">
                <el-tag v-if="row.status === 'pending'" type="warning" size="small">待核销</el-tag>
                <el-tag v-else-if="row.status === 'used'" type="success" size="small">已核销</el-tag>
                <el-tag v-else type="info" size="small">已退款</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">最近预约</span>
              <el-button text type="primary" @click="router.push('/reservations')">查看全部</el-button>
            </div>
          </template>
          <el-table :data="stats.recentReservations.value" size="small">
            <el-table-column prop="id" label="预约号" width="170" show-overflow-tooltip />
            <el-table-column prop="visitorName" label="游客" width="80" />
            <el-table-column prop="visitDate" label="游玩日期" width="110" />
            <el-table-column prop="quantity" label="人数" width="70" align="center" />
            <el-table-column label="状态" width="90" align="center">
              <template #default="{ row }">
                <el-tag v-if="row.status === 'pending'" type="warning" size="small">待确认</el-tag>
                <el-tag v-else-if="row.status === 'confirmed'" type="success" size="small">已确认</el-tag>
                <el-tag v-else type="info" size="small">已取消</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  Money,
  CircleCheck,
  Calendar,
  Ticket,
  Plus,
  Search,
  Setting,
  Warning
} from '@element-plus/icons-vue'
import { stats, ticketStore } from '../mock/ticketData'

const router = useRouter()

const onSaleCount = computed(() => ticketStore.all().filter(t => t.status === 'on').length)
const totalSalesCount = computed(() =>
  stats.salesByTicketType.value.reduce((sum, item) => sum + item.count, 0)
)
</script>

<style scoped>
.dashboard {
  min-width: 0;
}

.stat-cards {
  margin-bottom: 0;
}

.stat-card {
  border-radius: 12px;
  border: none;
  overflow: hidden;
}

.stat-card :deep(.el-card__body) {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 18px;
}

.stat-icon {
  width: 72px;
  height: 72px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
}

.stat-sales .stat-icon {
  background: linear-gradient(135deg, #22c55e, #16a34a);
  box-shadow: 0 4px 16px rgba(34, 197, 94, 0.3);
}

.stat-verify .stat-icon {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  box-shadow: 0 4px 16px rgba(245, 158, 11, 0.3);
}

.stat-reserve .stat-icon {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
}

.stat-ticket .stat-icon {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  box-shadow: 0 4px 16px rgba(139, 92, 246, 0.3);
}

.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-label {
  color: #6b7280;
  font-size: 13px;
  margin-bottom: 6px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  line-height: 1.2;
}

.stat-unit {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.stat-extra {
  margin-top: 6px;
  font-size: 12px;
  color: #22c55e;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
}

.quick-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.quick-actions .el-button {
  height: 52px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
}

.low-stock-alert {
  border: 2px solid #fecaca;
  background: linear-gradient(135deg, #fef2f2, #fff1f2);
  border-radius: 12px;
}

.low-stock-alert :deep(.el-card__body) {
  padding: 20px 24px;
}

.low-stock-alert-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.low-stock-alert-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
  animation: pulse-icon 2s infinite;
  box-shadow: 0 4px 16px rgba(239, 68, 68, 0.3);
}

@keyframes pulse-icon {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 4px 16px rgba(239, 68, 68, 0.3);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
  }
}

.low-stock-alert-info {
  flex: 1;
  min-width: 0;
}

.low-stock-alert-title {
  font-size: 18px;
  font-weight: 700;
  color: #991b1b;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.low-stock-count-tag {
  animation: pulse-tag 2s infinite;
}

@keyframes pulse-tag {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.low-stock-alert-list {
  display: flex;
  flex-wrap: wrap;
}
</style>
