<template>
  <div class="ticket-types">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索票种名称"
              style="width: 240px; margin-right: 12px"
              clearable
              :prefix-icon="Search"
            />
            <el-select v-model="filterStatus" placeholder="票种状态" style="width: 140px" clearable>
              <el-option label="在售" value="on" />
              <el-option label="停售" value="off" />
            </el-select>
          </div>
          <el-button type="primary" @click="openCreateDialog" :icon="Plus">
            新增票种
          </el-button>
        </div>
      </template>

      <el-table :data="filteredList" stripe style="width: 100%" :row-class-name="getRowClassName">
        <el-table-column prop="id" label="票种编号" width="120" />
        <el-table-column prop="name" label="票种名称" min-width="160">
          <template #default="{ row }">
            <div class="ticket-name-cell">
              <span style="font-weight: 500">{{ row.name }}</span>
              <el-tag
                v-if="isLowStock(row) && row.status === 'on'"
                type="danger"
                effect="dark"
                size="small"
                class="low-stock-tag"
              >
                <el-icon style="margin-right: 2px"><Warning /></el-icon>
                低库存
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="scenicSpot" label="所属景区" min-width="180" />
        <el-table-column prop="price" label="价格（元）" width="120" align="right">
          <template #default="{ row }">
            <span style="color: #dc2626; font-weight: 600">¥{{ row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="140" align="center">
          <template #default="{ row }">
            <div class="stock-cell">
              <el-tag
                :type="isLowStock(row) ? 'danger' : 'success'"
                size="small"
                effect="light"
                class="stock-tag"
              >
                {{ row.stock }} 张
              </el-tag>
              <span v-if="isLowStock(row) && row.status === 'on'" class="threshold-hint">
                阈值 {{ row.lowStockThreshold ?? 50 }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="说明" min-width="180" show-overflow-tooltip />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              active-value="on"
              inactive-value="off"
              @change="handleToggleStatus(row.id)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="170" />
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="openEditDialog(row)">编辑</el-button>
            <el-button type="warning" link @click="openSellDialog(row)">售票</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-if="filteredList.length > 0"
        class="pagination"
        layout="total, prev, pager, next"
        :total="filteredList.length"
        :page-size="10"
        background
      />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑票种' : '新增票种'"
      width="560px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        label-position="right"
      >
        <el-form-item label="票种名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入票种名称" maxlength="30" show-word-limit />
        </el-form-item>
        <el-form-item label="所属景区" prop="scenicSpot">
          <el-input v-model="formData.scenicSpot" placeholder="请输入景区名称" />
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input-number
            v-model="formData.price"
            :min="0"
            :precision="2"
            :step="10"
            style="width: 100%"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item label="库存" prop="stock">
          <el-input-number
            v-model="formData.stock"
            :min="0"
            :step="10"
            style="width: 100%"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item label="低库存阈值" prop="lowStockThreshold">
          <el-input-number
            v-model="formData.lowStockThreshold"
            :min="0"
            :step="10"
            style="width: 100%"
            controls-position="right"
          />
          <div style="font-size: 12px; color: #9ca3af; margin-top: 4px">
            库存低于此值时将显示低库存提醒
          </div>
        </el-form-item>
        <el-form-item label="票种说明" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入票种说明"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="上架状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="on">立即上架</el-radio>
            <el-radio label="off">暂不上架</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="sellDialogVisible"
      title="售票登记"
      width="500px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-alert
        type="info"
        :closable="false"
        style="margin-bottom: 16px"
      >
        <template #title>
          当前票种：<strong>{{ currentTicket?.name }}</strong>，单价：<strong style="color: #dc2626">¥{{ currentTicket?.price }}</strong>
        </template>
      </el-alert>
      <el-form
        ref="sellFormRef"
        :model="sellForm"
        :rules="sellFormRules"
        label-width="100px"
        label-position="right"
      >
        <el-form-item label="游客姓名" prop="visitorName">
          <el-input v-model="sellForm.visitorName" placeholder="请输入游客姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="visitorPhone">
          <el-input v-model="sellForm.visitorPhone" placeholder="请输入手机号" maxlength="11" />
        </el-form-item>
        <el-form-item label="身份证号" prop="idCard">
          <el-input v-model="sellForm.idCard" placeholder="请输入身份证号" maxlength="18" />
        </el-form-item>
        <el-form-item label="购买数量" prop="quantity">
          <el-input-number
            v-model="sellForm.quantity"
            :min="1"
            :max="currentTicket?.stock || 1"
            style="width: 100%"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item label="应收金额">
          <span style="color: #dc2626; font-size: 18px; font-weight: 700">
            ¥{{ (sellForm.quantity * (currentTicket?.price || 0)).toLocaleString() }}
          </span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="sellDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitSell">确认售票</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Warning } from '@element-plus/icons-vue'
import {
  ticketStore,
  orderStore,
  isLowStock,
  type TicketType
} from '../mock/ticketData'

const searchKeyword = ref('')
const filterStatus = ref('')

const filteredList = computed(() => {
  let list = ticketStore.all()
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    list = list.filter(t =>
      t.name.toLowerCase().includes(kw) ||
      t.id.toLowerCase().includes(kw) ||
      t.scenicSpot.toLowerCase().includes(kw)
    )
  }
  if (filterStatus.value) {
    list = list.filter(t => t.status === filterStatus.value)
  }
  return list
})

function getRowClassName({ row }: { row: TicketType }) {
  if (isLowStock(row) && row.status === 'on') {
    return 'low-stock-row'
  }
  return ''
}

const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref('')
const formRef = ref<FormInstance>()
const formData = reactive({
  name: '',
  scenicSpot: '张家界国家森林公园',
  price: 100,
  stock: 100,
  lowStockThreshold: 50,
  description: '',
  status: 'on' as 'on' | 'off'
})

const formRules: FormRules = {
  name: [{ required: true, message: '请输入票种名称', trigger: 'blur' }],
  scenicSpot: [{ required: true, message: '请输入景区名称', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入库存', trigger: 'blur' }],
  lowStockThreshold: [{ required: true, message: '请输入低库存阈值', trigger: 'blur' }]
}

function openCreateDialog() {
  isEdit.value = false
  editingId.value = ''
  Object.assign(formData, {
    name: '',
    scenicSpot: '张家界国家森林公园',
    price: 100,
    stock: 100,
    lowStockThreshold: 50,
    description: '',
    status: 'on' as const
  })
  dialogVisible.value = true
}

function openEditDialog(row: TicketType) {
  isEdit.value = true
  editingId.value = row.id
  Object.assign(formData, {
    name: row.name,
    scenicSpot: row.scenicSpot,
    price: row.price,
    stock: row.stock,
    lowStockThreshold: row.lowStockThreshold ?? 50,
    description: row.description,
    status: row.status
  })
  dialogVisible.value = true
}

async function submitForm() {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (!valid) return
    if (isEdit.value) {
      ticketStore.update(editingId.value, { ...formData })
      ElMessage.success('票种已更新')
    } else {
      ticketStore.add({ ...formData })
      ElMessage.success('票种已创建')
    }
    dialogVisible.value = false
  })
}

function handleToggleStatus(id: string) {
  ticketStore.toggleStatus(id)
  const t = ticketStore.all().find(x => x.id === id)
  ElMessage.success(t?.status === 'on' ? '已上架' : '已下架')
}

function handleDelete(row: TicketType) {
  ElMessageBox.confirm(`确定要删除票种「${row.name}」吗？`, '删除确认', {
    type: 'warning',
    confirmButtonText: '删除',
    cancelButtonText: '取消'
  })
    .then(() => {
      ticketStore.remove(row.id)
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

const sellDialogVisible = ref(false)
const currentTicket = ref<TicketType | null>(null)
const sellFormRef = ref<FormInstance>()
const sellForm = reactive({
  visitorName: '',
  visitorPhone: '',
  idCard: '',
  quantity: 1
})

const sellFormRules: FormRules = {
  visitorName: [{ required: true, message: '请输入游客姓名', trigger: 'blur' }],
  visitorPhone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  idCard: [
    { required: true, message: '请输入身份证号', trigger: 'blur' },
    {
      pattern: /(^\d{15}$)|(^\d{17}(\d|X|x)$)/,
      message: '身份证号格式不正确',
      trigger: 'blur'
    }
  ],
  quantity: [{ required: true, message: '请输入数量', trigger: 'blur' }]
}

function openSellDialog(row: TicketType) {
  currentTicket.value = row
  Object.assign(sellForm, {
    visitorName: '',
    visitorPhone: '',
    idCard: '',
    quantity: 1
  })
  sellDialogVisible.value = true
}

async function submitSell() {
  if (!sellFormRef.value || !currentTicket.value) return
  await sellFormRef.value.validate((valid) => {
    if (!valid) return
    const ticket = currentTicket.value!
    orderStore.create({
      ticketTypeId: ticket.id,
      ticketTypeName: ticket.name,
      scenicSpot: ticket.scenicSpot,
      visitorName: sellForm.visitorName,
      visitorPhone: sellForm.visitorPhone,
      idCard: sellForm.idCard,
      quantity: sellForm.quantity,
      totalPrice: sellForm.quantity * ticket.price
    })
    ticketStore.update(ticket.id, { stock: ticket.stock - sellForm.quantity })
    ElMessage.success(`售票成功！订单号已生成，总金额 ¥${(sellForm.quantity * ticket.price).toLocaleString()}`)
    sellDialogVisible.value = false
  })
}
</script>

<style scoped>
.ticket-types {
  min-width: 0;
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

.pagination {
  margin-top: 16px;
  justify-content: flex-end;
}

.ticket-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.low-stock-tag {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

.stock-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stock-tag {
  font-weight: 600;
}

.threshold-hint {
  font-size: 11px;
  color: #ef4444;
}

:deep(.low-stock-row) {
  background-color: #fef2f2 !important;
}

:deep(.low-stock-row:hover td) {
  background-color: #fee2e2 !important;
}

:deep(.el-table--striped .low-stock-row td) {
  background-color: #fef2f2 !important;
}

:deep(.el-table--striped .low-stock-row:hover td) {
  background-color: #fee2e2 !important;
}
</style>
