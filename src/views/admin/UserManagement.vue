<template>
  <div class="user-management-page">
    <div class="page-header">
      <h2>人员管理</h2>
      <el-button type="primary" @click="showAddModal = true">添加用户</el-button>
    </div>

    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="用户名">
          <el-input v-model="searchForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="真实姓名">
          <el-input v-model="searchForm.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="searchForm.role" placeholder="全部角色" style="width: 180px;">
            <el-option label="全部" value="" />
            <el-option label="学生" :value="UserRole.STUDENT" />
            <el-option label="配送员" :value="UserRole.DELIVERY_STAFF" />
            <el-option label="管理员" :value="UserRole.ADMIN" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table :data="users" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="realName" label="真实姓名" />
        <el-table-column prop="role" label="角色">
          <template #default="scope">
            <span :class="['role-tag', `role-${scope.row.role.toLowerCase()}`]">
              {{ getRoleName(scope.row.role) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="buildingName" label="所属楼栋" />
        <el-table-column prop="phone" label="联系电话" />
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <span :class="['status-tag', scope.row.status === 1 ? 'status-active' : 'status-disabled']">
              {{ scope.row.status === 1 ? '启用' : '禁用' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button
              size="small"
              :type="scope.row.status === 1 ? 'warning' : 'success'"
              @click="handleToggleStatus(scope.row.id)"
            >
              {{ scope.row.status === 1 ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        class="pagination"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        @current-change="handlePageChange"
      />
    </el-card>

    <el-dialog :title="editUser ? '编辑用户' : '添加用户'" v-model="showAddModal" width="450px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="!!editUser" placeholder="学号/工号" />
        </el-form-item>
        <el-form-item v-if="!editUser" label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="form.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role">
            <el-option label="学生" :value="UserRole.STUDENT" />
            <el-option label="配送员" :value="UserRole.DELIVERY_STAFF" />
            <el-option label="管理员" :value="UserRole.ADMIN" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.role !== UserRole.ADMIN" label="所属楼栋">
          <DormitorySelector v-model="form.buildingId" placeholder="选择楼栋" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddModal = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted, watch } from 'vue'
import { request } from '@/utils/request'
import { UserRole, type RegisterRequest } from '@/types/user'
import DormitorySelector from '@/components/DormitorySelector.vue'
import { message } from '@/utils/message'

const searchForm = reactive({
  username: '',
  realName: '',
  role: '' as UserRole | ''
})

interface AdminUserForm {
  username: string
  password: string
  role: UserRole
  buildingId: number | null
  realName: string
  phone: string
}

const form = reactive<AdminUserForm>({
  username: '',
  password: '',
  role: UserRole.STUDENT,
  buildingId: null,
  realName: '',
  phone: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

const showAddModal = ref(false)
const editUser = ref<any>(null)
const formRef = ref()
const saving = ref(false)

const users = ref<any[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

function getRoleName(role: string) {
  switch (role) {
    case UserRole.STUDENT:
      return '学生'
    case UserRole.DELIVERY_STAFF:
      return '配送员'
    case UserRole.ADMIN:
      return '管理员'
    default:
      return ''
  }
}

async function loadUsers(page: number = 1) {
  try {
    const params: Record<string, any> = { page, size: pageSize.value }
    if (searchForm.username) params.username = searchForm.username
    if (searchForm.realName) params.realName = searchForm.realName
    if (searchForm.role) params.role = searchForm.role
    
    const response = await request.get('/admin/users', params)
    if (response.code === 200) {
      users.value = response.data.list
      total.value = response.data.total
      currentPage.value = page
    }
  } catch (error) {
    message.error('获取用户列表失败')
  }
}

function handleSearch() {
  loadUsers(1)
}

function resetSearch() {
  searchForm.username = ''
  searchForm.realName = ''
  searchForm.role = ''
  loadUsers(1)
}

function handleEdit(user: any) {
  editUser.value = user
  form.username = user.username
  form.realName = user.realName
  form.phone = user.phone
  form.role = user.role
  form.buildingId = user.buildingId
  showAddModal.value = true
}

async function handleToggleStatus(id: number) {
  try {
    const response = await request.put(`/admin/user/${id}/status`)
    if (response.code === 200) {
      message.success('操作成功')
      loadUsers(currentPage.value)
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('操作失败')
  }
}

async function handleSave() {
  if (!formRef.value) return
  await formRef.value.validate()
  saving.value = true
  try {
    let response
    if (editUser.value) {
      response = await request.put(`/admin/user/${editUser.value.id}`, form)
    } else {
      response = await request.post('/admin/user', form)
    }
    if (response.code === 200) {
      message.success('保存成功')
      showAddModal.value = false
      editUser.value = null
      Object.assign(form, {
        username: '',
        password: '',
        role: UserRole.STUDENT,
        buildingId: null,
        realName: '',
        phone: ''
      })
      loadUsers(currentPage.value)
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('保存失败')
  } finally {
    saving.value = false
  }
}

function handlePageChange(page: number) {
  loadUsers(page)
}

watch(() => form.role, () => {
  if (form.role === UserRole.ADMIN) {
    form.buildingId = null
  }
})

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.user-management-page {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  padding: 20px;
}

.role-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.role-student {
  background-color: #dbeafe;
  color: #2563eb;
}

.role-delivery_staff {
  background-color: #dcfce7;
  color: #16a34a;
}

.role-admin {
  background-color: #fef3c7;
  color: #d97706;
}

.status-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.status-active {
  background-color: #dcfce7;
  color: #16a34a;
}

.status-disabled {
  background-color: #f3f4f6;
  color: #6b7280;
}

.pagination {
  margin-top: 16px;
  text-align: right;
}
</style>