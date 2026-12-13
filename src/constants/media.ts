import type {MediaStatus} from '@/api/media.ts'

export const MEDIA_CATEGORY_OPTIONS = [
  { id: 1, name: '视频' },
  { id: 2, name: '音频' },
  { id: 3, name: '图片' },
  { id: 4, name: '文档' },
] as const

export const MEDIA_STATUS_OPTIONS: { value: MediaStatus; label: string }[] = [
  { value: 'published', label: '已上架' },
  { value: 'offline', label: '已下架' },
]
