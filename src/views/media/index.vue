<template>
  <div class="media">
    <MediaSearchBar
      :keyword="filters.keyword"
      :category-id="filters.categoryId"
      :status="filters.status"
      @update:keyword="filters.keyword = $event"
      @update:category-id="filters.categoryId = $event"
      @update:status="filters.status = $event"
      @search="onSearch"
      @reset="onReset"
    />

    <div class="media__table">
      <table>
        <thead>
          <tr>
            <th>标题</th>
            <th>分类</th>
            <th>状态</th>
            <th>大小</th>
            <th>时长</th>
            <th>上传者</th>
            <th>上传时间</th>
            <th class="ta-right">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in mediaList" :key="item.id">
            <td>
              <div class="cell-title">
                <span class="thumb">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M10 8l5 4-5 4z" />
                  </svg>
                </span>
                <div>
                  <b>{{ item.title }}</b>
                </div>
              </div>
            </td>
            <td><span class="tag">{{ item.category?.name ?? '—' }}</span></td>
            <td>
              <StatusChip :type="statusMeta[normalizedStatus(item.status)].type">
                {{ statusMeta[normalizedStatus(item.status)].label }}
              </StatusChip>
            </td>
            <td class="mono">{{ formatFileSize(item.fileSize) }}</td>
            <td class="mono">{{ formatDuration(item.category?.slug, item.duration) }}</td>
            <td>{{ item.uploader?.nickname || item.uploader?.username || '—' }}</td>
            <td class="mono">{{ formatCreatedAt(item.createdAt) }}</td>
            <td>
              <div class="rowacts">
                <button v-permission="'media:edit'" class="act" type="button" title="编辑" aria-label="编辑媒资" @click="openEdit(item)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                  </svg>
                </button>
                <button v-permission="'media:delete'" class="act act--danger" type="button" title="删除" aria-label="删除媒资" @click="onDelete(item)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <el-pagination
        class="pager"
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next"
        @current-change="onPageChange"
        @size-change="onPageSizeChange"
      />
    </div>

    <el-dialog v-model="editVisible" title="编辑媒资" width="480px">
      <el-form :model="editForm" label-width="72px">
        <el-form-item label="标题">
          <el-input v-model="editForm.title" maxlength="200" placeholder="请输入标题" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="editForm.categoryId" placeholder="选择分类" style="width: 100%">
            <el-option v-for="category in MEDIA_CATEGORY_OPTIONS" :key="category.id" :label="category.name" :value="category.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="editForm.status" style="width: 100%">
            <el-option v-for="status in MEDIA_STATUS_OPTIONS" :key="status.value" :label="status.label" :value="status.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="标签">
          <el-select
            v-model="editForm.tags"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="输入后回车添加"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" :loading="editSaving" @click="onSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {onMounted, reactive, ref} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import StatusChip from '@/components/StatusChip.vue'
import {MEDIA_CATEGORY_OPTIONS, MEDIA_STATUS_OPTIONS} from '@/constants/media.ts'
import {deleteMediaAPI, getMediaListAPI, type MediaStatus, updateMediaAPI} from '@/api/media.ts'
import MediaSearchBar from './components/MediaSearchBar.vue'

interface MediaInfo {
  id: number
  title: string
  status: MediaStatus
  tags: string[]
  fileSize: number
  duration: number | null
  fileName: string | null
  fileUrl: string | null
  coverUrl: string | null
  mimeType: string | null
  category: {
    id: number
    name: string
    slug: string
  } | null
  uploader: {
    id: number
    nickname: string | null
    username: string
  } | null
  createdAt: string
}

const mediaList = ref<MediaInfo[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const filters = reactive<{
  keyword: string
  categoryId?: number
  status?: MediaStatus
}>({
  keyword: '',
  categoryId: undefined,
  status: undefined,
})

let requestSequence = 0

const normalizedKeyword = () => filters.keyword.trim() || undefined

const loadData = async () => {
  const sequence = ++requestSequence

  try {
    const res = await getMediaListAPI(
      page.value,
      pageSize.value,
      normalizedKeyword(),
      filters.status,
      filters.categoryId,
    )

    if (sequence !== requestSequence) return

    mediaList.value = res.data.list
    total.value = res.data.total
  } catch (error) {
    if (sequence !== requestSequence) return

    console.error('媒资资源加载失败', error)
    ElMessage.error('媒资资源加载失败')
  }
}

const onSearch = () => {
  page.value = 1
  void loadData()
}

const onReset = () => {
  filters.keyword = ''
  filters.categoryId = undefined
  filters.status = undefined
  page.value = 1
  void loadData()
}

const onPageChange = () => {
  void loadData()
}

const onPageSizeChange = () => {
  page.value = 1
  void loadData()
}

onMounted(() => {
  void loadData()
})

const statusMeta: Record<MediaStatus, { type: 'ok' | 'warn'; label: string }> = {
  published: { type: 'ok', label: '已上架' },
  offline: { type: 'warn', label: '已下架' },
}

// 数据库迁移前的旧 draft 行按已确认的业务规则展示为已上架，避免暴露原始内部值。
const normalizedStatus = (status: string): MediaStatus =>
  status === 'offline' ? 'offline' : 'published'

const formatFileSize = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`

const formatDuration = (categorySlug: string | undefined, duration: number | null) => {
  if (!['video', 'audio'].includes(categorySlug ?? '') || duration === null) return '--'

  const minutes = Math.floor(duration / 60)
  const seconds = duration % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

const formatCreatedAt = (createdAt: string) => {
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

const editVisible = ref(false)
const editSaving = ref(false)
const editForm = reactive<{
  id: number
  title: string
  categoryId?: number
  status: MediaStatus
  tags: string[]
}>({
  id: 0,
  title: '',
  categoryId: undefined,
  status: 'published',
  tags: [],
})

const openEdit = (item: MediaInfo) => {
  editForm.id = item.id
  editForm.title = item.title
  editForm.categoryId = item.category?.id
  editForm.status = normalizedStatus(item.status)
  editForm.tags = [...(item.tags ?? [])]
  editVisible.value = true
}

const onSave = async () => {
  if (!editForm.title.trim()) {
    ElMessage.warning('标题不能为空')
    return
  }

  editSaving.value = true
  try {
    await updateMediaAPI(editForm.id, {
      title: editForm.title.trim(),
      categoryId: editForm.categoryId,
      status: editForm.status,
      tags: editForm.tags,
    })
    ElMessage.success('修改成功')
    editVisible.value = false
    await loadData()
  } catch (error) {
    console.error('媒资修改失败', error)
    ElMessage.error('媒资修改失败')
  } finally {
    editSaving.value = false
  }
}

const onDelete = async (item: MediaInfo) => {
  try {
    await ElMessageBox.confirm(
      `确定删除「${item.title}」吗？删除后不可恢复。`,
      '删除确认',
      {type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消'},
    )
  } catch {
    return
  }

  try {
    await deleteMediaAPI(item.id)
    ElMessage.success('删除成功')

    if (mediaList.value.length === 1 && page.value > 1) {
      page.value--
    }
    await loadData()
  } catch (error) {
    console.error('媒资删除失败', error)
    ElMessage.error('媒资删除失败')
  }
}
</script>

<style lang="scss" scoped src="./style.scss"></style>
