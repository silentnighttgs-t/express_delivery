import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'

export const message = {
  success: (msg: string) => ElMessage.success(msg),
  error: (msg: string) => ElMessage.error(msg),
  warning: (msg: string) => ElMessage.warning(msg),
  info: (msg: string) => ElMessage.info(msg),
  confirm: (msg: string, title: string = '提示') => 
    ElMessageBox.confirm(msg, title, {
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    }),
  notify: (msg: string, title: string = '通知') => 
    ElNotification.info({ title, message: msg })
}

export { ElMessage, ElMessageBox, ElNotification }