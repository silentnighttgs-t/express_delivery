<template>
  <div class="send-express-page">
    <div class="page-header">
      <h2>校内寄件</h2>
    </div>

    <el-card class="send-form-card">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="收件人姓名" prop="recipientName">
              <el-input v-model="form.recipientName" placeholder="请输入收件人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="recipientPhone">
              <el-input v-model="form.recipientPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="收件楼栋" prop="buildingId">
          <DormitorySelector v-model="form.buildingId" placeholder="请选择收件楼栋" />
        </el-form-item>

        <el-form-item label="物品信息" prop="itemInfo">
          <el-input
            v-model="form.itemInfo"
            type="textarea"
            placeholder="请描述物品信息"
            :rows="3"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="物品重量(kg)" prop="weight">
              <el-input-number v-model="form.weight" :min="0.1" :step="0.1" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注">
              <el-input v-model="form.remark" placeholder="选填，如有特殊要求请填写" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item class="form-actions">
          <el-button @click="resetForm">重置</el-button>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">提交寄件</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useExpressStore } from '@/stores/express'
import type { SendExpressRequest } from '@/types/express'
import DormitorySelector from '@/components/DormitorySelector.vue'
import { message } from '@/utils/message'

const expressStore = useExpressStore()
const formRef = ref()
const submitting = ref(false)

const form = reactive<SendExpressRequest>({
  recipientName: '',
  recipientPhone: '',
  buildingId: 0,
  itemInfo: '',
  weight: 0.5,
  remark: ''
})

const rules = {
  recipientName: [{ required: true, message: '请输入收件人姓名', trigger: 'blur' }],
  recipientPhone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
  buildingId: [{ required: true, message: '请选择收件楼栋', trigger: 'change' }],
  itemInfo: [{ required: true, message: '请描述物品信息', trigger: 'blur' }],
  weight: [{ required: true, message: '请输入物品重量', trigger: 'blur' }]
}

function resetForm() {
  if (!formRef.value) return
  formRef.value.resetFields()
  form.weight = 0.5
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate()
  submitting.value = true
  try {
    const response = await expressStore.sendExpress(form)
    if (response.code === 200) {
      message.success('寄件申请提交成功，驿站将尽快处理')
      resetForm()
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('提交失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.send-express-page {
  max-width: 800px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.send-form-card {
  padding: 24px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}
</style>