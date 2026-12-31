<template>
  <div class="upload">
    <div class="upload__head">
      <div class="upload__title">
        上传中心
      </div>
      <div class="upload__speed" v-if="visibleTasks.some(task => task.status === 'uploading')">
        <img src="@/assets/upload/speed.svg" alt="">
        总速度
        <div class="upload__speed-value">
          {{ formatSpeed(uploadStore.allTaskSpeed) }}
        </div>
      </div>
    </div>

    <UploadDropzone @files="handleFiles" :is-empty="visibleTasks.length === 0"/>

    <section v-if="visibleTasks.length" class="task-list" aria-label="上传任务">
      <div class="task-list__tabs">
        <button v-for="tab in tabs" :key="tab.label" type="button" class="task-list__tab"
                :aria-pressed="activeFilter === tab.label" :class="{ 'active-tab': activeFilter === tab.label }"
                @click="handleChangeActive(tab.label)">
          {{ tab.name }} <span class="task-list__count">{{ tab.tasks.length }}</span>
        </button>
      </div>
      <div class="task-row task-row--header">
        <span>文件名称</span>
        <span>上传进度</span>
        <span>传输信息</span>
        <span>操作</span>
      </div>

      <div v-if="filteredTasks.length === 0" class="task-list__empty" role="status">
        暂无此类任务
      </div>

      <template v-else>
        <article :data-status="task.status" v-for="task in filteredTasks" :key="task.taskId" class="task">
          <div class="task-row">
            <div class="task__file">
              <img :src="getFileIcon(task.fileName)" width="38" height="44" alt="">
              <div class="task__meta">
                <b tabindex="0" :title="task.fileName">{{ task.fileName }}</b>
                <small>{{ formatFileSize(task) }}</small>
              </div>
            </div>
            <div class="task__progress">
              <div class="task__progress-label">
                <strong :class="{error: isErrorTask(task)}">{{ getStatusLabel(task) }}</strong>
                <span v-if="task.status === 'completed'" class="check" aria-hidden="true">✓</span>
                <span v-else-if="showProgress(task)">{{ getProgress(task) }}%</span>
              </div>
              <div v-if="showProgress(task)" class="bar" role="progressbar" :aria-label="task.fileName" :aria-valuenow="getProgress(task)" :class="getBarClass(task)"><i :style="{width: getProgress(task) + '%'}"/></div>
            </div>
            <div class="task__transfer">
              <template v-if="task.status === 'uploading'">
                {{ formatSpeed(uploadStore.getTaskSpeed(task.taskId)) }}
                <small>{{ formatRemainingTime(uploadStore.getRemainingTime(task.taskId)) }}</small>
              </template>
              <span v-else-if="task.errorMessage" class="task__error">{{ task.errorMessage }}</span>
              <span v-else-if="task.status === 'queued'">等待空位</span>
              <span v-else-if="task.status === 'paused'">等待继续</span>
              <span v-else-if="task.status === 'completed'">上传成功</span>
              <span v-else>处理中…</span>
            </div>
            <div class="task__actions">
              <button v-for="action in getActions(task)" :key="action.label" type="button"
                      class="task__action" :title="action.label" :aria-label="action.label"
                      :aria-expanded="action.expanded" @click="action.run">
                <img :src="action.icon" width="19" height="19" alt="">
              </button>
            </div>
          </div>
          <ChunkGrid
              v-if="task.chunkStats.length && expandedIds.has(task.taskId)"
              :chunk-stats="task.chunkStats"
              :uploadeds="getChunks(task, CHUNKUPLOADED)"
              :unuploads="getChunks(task, CHUNKUNUPLOAD)"
              :upload-fails="getChunks(task, CHUNKUPLOADFAIL)"
              :uploadings="getChunks(task, CHUNKUPLOADING)"
          />
        </article>
      </template>
    </section>
  </div>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'

import UploadDropzone from './components/UploadDropzone.vue'
import ChunkGrid from './components/ChunkGrid.vue'
import {useUploadStore, type UploadTask} from '@/store/useUploadStore.ts'
import {CHUNKUNUPLOAD, CHUNKUPLOADED, CHUNKUPLOADFAIL, CHUNKUPLOADING} from './enums/chunkUploadStats'
import pauseIcon from '@/assets/upload/pause.svg'
import resumeIcon from '@/assets/upload/resume.svg'
import retryIcon from '@/assets/upload/retry.svg'
import cancelIcon from '@/assets/upload/cancel.svg'
import expandIcon from '@/assets/upload/expand.svg'
import collapseIcon from '@/assets/upload/collapse.svg'
import {getFileIcon} from '@/utils/fileIcon'

const uploadStore = useUploadStore()
const visibleTasks = computed(() => uploadStore.visibleTasks)
const expandedIds = ref(new Set<string>())

type TaskFilter = 'all' | 'processing' | 'completed' | 'error'
const activeFilter = ref<TaskFilter>('all')

const handleChangeActive = (label: TaskFilter) => {
  activeFilter.value = label
}

const registrationFailed = (task: UploadTask) =>
    task.status === 'mediaPending' && !!task.errorMessage

const isErrorTask = (task: UploadTask) => task.status === 'failed' || registrationFailed(task)

const isProcessingTask = (task: UploadTask) => task.status !== 'completed' && !isErrorTask(task)

interface TaskTab {
  label: TaskFilter,
  name: string,
  tasks: UploadTask[]
}

const tabs = computed<TaskTab[]>(() => {
  return [
    {
      label: 'all',
      name: '全部',
      tasks: visibleTasks.value
    },
    {
      label: 'processing',
      name: '进行中',
      tasks: visibleTasks.value.filter(isProcessingTask)
    },
    {
      label: 'completed',
      name: '已完成',
      tasks: visibleTasks.value.filter(
          task => task.status === 'completed'
      )
    },
    {
      label: 'error',
      name: '异常',
      tasks: visibleTasks.value.filter(isErrorTask)
    },
  ]
})

const filteredTasks = computed(() => {
  return tabs.value.find(
      tab => tab.label === activeFilter.value
  )?.tasks ?? []
})

const toggleExpand = (id: string) => {
  if (expandedIds.value.has(id)) expandedIds.value.delete(id)
  else expandedIds.value.add(id)
}

interface TaskAction {
  label: string
  icon: string
  expanded?: boolean
  run: () => void
}

const getActions = (task: UploadTask) => {
  const {taskId, status} = task
  const actions: TaskAction[] = []
  if (status === 'hashing' || status === 'uploading' || status === 'queued') {
    actions.push({label: '暂停', icon: pauseIcon, run: () => uploadStore.pauseTask(taskId)})
  } else if (status === 'paused') {
    actions.push({label: '继续', icon: resumeIcon, run: () => uploadStore.resumeTask(taskId)})
  } else if (status === 'failed' || registrationFailed(task)) {
    actions.push({
      label: registrationFailed(task) ? '重试登记' : '重试', icon: retryIcon,
      run: () => uploadStore.retryTask(taskId)
    })
  }

  if (status !== 'merging' && (status !== 'mediaPending' || registrationFailed(task))) {
    actions.push({label: removeLabel(task), icon: cancelIcon, run: () => removeTask(task)})
  }
  if (task.chunkStats.length) {
    const expanded = expandedIds.value.has(taskId)
    actions.push({
      label: expanded ? '收起分片' : '展开分片', expanded,
      icon: expanded ? collapseIcon : expandIcon, run: () => toggleExpand(taskId)
    })
  }
  return actions
}

const getChunks = (task: UploadTask, status: string) =>
    task.chunkStats.filter(chunk => chunk.stat === status)

const getProgress = (task: UploadTask) => {
  if (['completed', 'merging', 'mediaPending'].includes(task.status) || task.isInstant) return 100
  if (!task.totalChunks || !task.fileSize) return 0

  const uploadedBytes = uploadStore.getUploadedBytes(task.taskId)

  return Math.min(Math.floor((uploadedBytes / task.fileSize) * 100), 100)
}

const showProgress = (task: UploadTask) =>
    !['completed', 'hashing'].includes(task.status) &&
    (task.status !== 'queued' || uploadStore.getUploadedBytes(task.taskId) > 0)

const formatFileSize = (task: UploadTask) => {
  const unit = task.fileSize >= 1048576 ? 1048576 : task.fileSize >= 1024 ? 1024 : 1
  const format = (bytes: number) => (bytes / unit).toLocaleString('zh-CN', {maximumFractionDigits: 1})
  const total = format(task.fileSize) + (unit === 1 ? ' B' : unit === 1024 ? ' KiB' : ' MiB')
  if (!showProgress(task) || task.fileUrl) return total
  return format(Math.min(task.fileSize, uploadStore.getUploadedBytes(task.taskId))) + ' / ' + total
}

const getStatusLabel = (task: UploadTask) => {
  switch (task.status) {
    case 'hashing':
      return '计算哈希中'
    case 'uploading':
      return '上传中'
    case 'paused':
      return '已暂停'
    case 'failed':
      return '上传失败'
    case 'merging':
      return '合并中'
    case 'mediaPending':
      return registrationFailed(task) ? '登记失败' : '登记媒资中'
    case 'completed':
      return task.isInstant ? '秒传完成' : '上传完成'
    case "queued":
      return '排队中'
  }
}

const getBarClass = (task: UploadTask) => {
  if (task.status === 'failed' || registrationFailed(task)) return 'bad'
  if (task.status === 'paused') return 'warn'
  if (task.status === 'completed') return 'ok'
  return ''
}

const handleFiles = async (files: File[]) => {
  try {
    const failedFiles = await uploadStore.createTasks(files)

    if (failedFiles.length) {
      ElMessage.warning(
          `${failedFiles.length} 个文件创建失败，${failedFiles.slice(0, 3).join('；')}`
      )
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '无法创建上传任务')
  }
}

const removeLabel = (task: UploadTask) =>
    task.status === 'completed' || registrationFailed(task) ? '移除记录' : '取消上传'

const removeTask = async (task: UploadTask) => {
  const label = removeLabel(task)
  const confirmed = await ElMessageBox.confirm('确认' + label + '「' + task.fileName + '」？本地原文件会保留。', label, {
    confirmButtonText: label, cancelButtonText: '返回',
  }).then(() => true, () => false)
  if (!confirmed) return
  const current = visibleTasks.value.find(item => item.taskId === task.taskId)
  if (!current || current.status === 'merging' || (current.status === 'mediaPending' && !registrationFailed(current))
      || removeLabel(current) !== label) return
  try {
    await uploadStore.removeTask(task.taskId)
    expandedIds.value.delete(task.taskId)
  } catch {
    ElMessage.error('移除失败，请重试')
  }
}

const formatSpeed = (speed: null | number) => {
  if (speed === null) return '--'
  else {
    if (speed >= 1024*1024) {
      return (speed / 1024 / 1024).toFixed(1) + ' MiB/s'
    } else if (speed >= 1024) {
      return (speed / 1024).toFixed(1) + ' KiB/s'
    } else {
      return speed.toFixed(0) + ' B/s'
    }
  }
}

const formatRemainingTime = (seconds: number | null): string => {
  if (seconds === null) return '估算中…'

  const hour = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60

  if (seconds >= 3600) {
    return '剩余约' + hour + '时' + minutes + '分'
  } else if (seconds >= 60) {
    return '剩余约' + minutes + '分' + remainingSeconds + '秒'
  } else {
    return '剩余约' + remainingSeconds + '秒'
  }
}

onMounted(() => {
  void uploadStore.restoreTasks()
})
</script>

<style lang="scss" scoped src="./style.scss"></style>
