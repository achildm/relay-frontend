import {defineStore} from 'pinia'
import {computed, reactive, ref} from 'vue'
import {chunkAPI, mergeAPI, verifyAPI} from '@/api/upload.ts'
import {createMediaAPI} from '@/api/media.ts'
import {useUserStore} from '@/store/useUserStore.ts'
import {deleteUploadFile, getUploadFile, saveUploadFile} from '@/utils/uploadDb.ts'
import type {CancelablePromise} from '@/utils/request.ts'
import HashWorker from '@/views/upload/workers/hashWorker.ts?worker'
import {
  CHUNKUNUPLOAD,
  CHUNKUPLOADED,
  CHUNKUPLOADFAIL,
  CHUNKUPLOADING,
  CONCURRENCY,
} from '@/views/upload/enums/chunkUploadStats.ts'
import {CHUNKSIZE} from '@/views/upload/enums/uploadStats.ts'
import type {ChunkStat} from '@/views/upload/interfaces/chunk.ts'

export type UploadTaskStatus =
  | 'hashing'
  | 'uploading'
  | 'paused'
  | 'failed'
  | 'merging'
  | 'mediaPending'
  | 'completed'

export interface UploadTask {
  taskId: string
  ownerUserId: string
  fileName: string
  fileSize: number
  mimeType: string
  lastModified: number
  totalChunks: number
  fileHash: string | null
  chunkStats: ChunkStat[]
  status: UploadTaskStatus
  isInstant: boolean
  fileUrl: string | null
  errorMessage: string | null
  createdAt: number
  updatedAt: number
}

type CancelableRequest = CancelablePromise<unknown>

interface UploadRuntime {
  completedBytes: number
  uploadingBytes: Map<number, number>
}

const runningTasks = new Set<string>()
const runVersions = new Map<string, number>()
const hashWorkers = new Map<string, Worker>()
const hashRejectors = new Map<string, (reason: Error) => void>()
const activeRequests = new Map<string, Set<CancelableRequest>>()
const restoredOwners = new Set<string>()

const now = () => Date.now()

const createTaskId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `upload-${now()}-${Math.random().toString(36).slice(2)}`
}

const createChunkStats = (totalChunks: number, uploadedIndexes: number[] = []): ChunkStat[] => {
  const uploaded = new Set(uploadedIndexes)
  return Array.from({length: totalChunks}, (_, chunkIndex) => ({
    chunkIndex,
    stat: uploaded.has(chunkIndex) ? CHUNKUPLOADED : CHUNKUNUPLOAD,
  }))
}

const isAbortError = (error: unknown) => {
  const candidate = error as { code?: string; name?: string }
  return candidate?.code === 'ERR_CANCELED' || candidate?.name === 'CanceledError' || candidate?.name === 'AbortError'
}

export const useUploadStore = defineStore(
  'upload',
  () => {
    const runtimeMap = reactive(new Map<string, UploadRuntime>)

    const initRuntime = (
      taskId: string,
      fileSize: number,
      uploadedIndexs: number[]
    ) => {
      const indexes = [...new Set(uploadedIndexs)]
      const completedBytes = indexes.reduce(
        (sum, index) => sum + Math.min(CHUNKSIZE, fileSize - index * CHUNKSIZE),
        0
      )
      const uploadRuntime: UploadRuntime = {
        completedBytes,
        uploadingBytes: new Map<number, number>
      }
      runtimeMap.set(taskId, uploadRuntime)
    }

    const tasks = ref<Record<string, UploadTask>>({})
    const activeTaskId = ref<string | null>(null)

    const currentUserId = () => {
      const id = useUserStore().userInfo.user.id
      return id === undefined ? null : String(id)
    }

    const activeTask = computed(() => {
      const userId = currentUserId()
      if (!userId) return null

      const current = activeTaskId.value ? tasks.value[activeTaskId.value] : undefined
      if (current?.ownerUserId === userId) return current

      return Object.values(tasks.value)
        .filter(task => task.ownerUserId === userId)
        .sort((a, b) => b.updatedAt - a.updatedAt)[0] ?? null
    })

    const visibleTasks = computed(() => {
      const userId = currentUserId()
      if (!userId) return []

      return Object.values(tasks.value)
        .filter(task => task.ownerUserId === userId)
        .sort((left, right) => {
          const leftIncomplete = left.status !== 'completed'
          const rightIncomplete = right.status !== 'completed'

          if (leftIncomplete !== rightIncomplete) return leftIncomplete ? -1 : 1
          if (right.updatedAt !== left.updatedAt) return right.updatedAt - left.updatedAt
          if (right.createdAt !== left.createdAt) return right.createdAt - left.createdAt
          return left.taskId.localeCompare(right.taskId)
        })
    })

    const getTask = (taskId: string) => tasks.value[taskId]

    const updateTask = (taskId: string, patch: Partial<UploadTask>) => {
      const task = getTask(taskId)
      if (!task) return

      Object.assign(task, patch, {updatedAt: now()})
    }

    const nextRunVersion = (taskId: string) => {
      const version = (runVersions.get(taskId) ?? 0) + 1
      runVersions.set(taskId, version)
      return version
    }

    const isCurrentRun = (taskId: string, version: number) => runVersions.get(taskId) === version

    const isTaskOwnerActive = (taskId: string) => {
      const task = getTask(taskId)
      return !!task && task.ownerUserId === currentUserId()
    }

    const isTaskRunnable = (taskId: string, version: number) =>
      isCurrentRun(taskId, version) && isTaskOwnerActive(taskId)

    const trackRequest = <T>(taskId: string, request: CancelablePromise<T>): CancelablePromise<T> => {
      const requests = activeRequests.get(taskId) ?? new Set<CancelableRequest>()
      requests.add(request as CancelableRequest)
      activeRequests.set(taskId, requests)
      return request
    }

    const untrackRequest = (taskId: string, request: CancelableRequest) => {
      const requests = activeRequests.get(taskId)
      if (!requests) return

      requests.delete(request)
      if (requests.size === 0) activeRequests.delete(taskId)
    }

    const getTaskFile = async (task: UploadTask) => {
      const file = await getUploadFile(task.taskId)
      if (!file) {
        throw new Error('本地文件不存在，请重新选择文件后重新上传')
      }

      if (
        file.name !== task.fileName
        || file.size !== task.fileSize
        || file.lastModified !== task.lastModified
      ) {
        throw new Error('本地文件与上传任务不一致，无法安全恢复上传')
      }

      return file
    }

    const calculateHash = (taskId: string, file: File, version: number) => new Promise<string>((resolve, reject) => {
      const worker = new HashWorker()
      hashWorkers.set(taskId, worker)
      hashRejectors.set(taskId, reject)

      worker.onmessage = event => {
        worker.terminate()
        if (hashWorkers.get(taskId) === worker) {
          hashWorkers.delete(taskId)
          hashRejectors.delete(taskId)
        }

        if (!isTaskRunnable(taskId, version)) {
          reject(new Error('哈希计算已取消'))
          return
        }

        if (!event.data || typeof event.data !== 'string') {
          reject(new Error('文件哈希计算失败'))
          return
        }

        resolve(event.data)
      }

      worker.onerror = () => {
        worker.terminate()
        if (hashWorkers.get(taskId) === worker) {
          hashWorkers.delete(taskId)
          hashRejectors.delete(taskId)
        }
        reject(new Error('文件哈希计算失败'))
      }

      worker.postMessage(file)
    })

    const registerMedia = async (taskId: string, fileSize: number, version: number) => {
      const task = getTask(taskId)
      if (!task?.fileHash || !task.fileUrl || !isTaskRunnable(taskId, version)) return

      updateTask(taskId, {status: 'mediaPending', errorMessage: null})
      const request = trackRequest(taskId, createMediaAPI(task.fileHash, task.fileName, task.fileUrl, fileSize))

      try {
        await request
        if (!isTaskRunnable(taskId, version)) return

        updateTask(taskId, {status: 'completed', errorMessage: null})
        try {
          await deleteUploadFile(taskId)
        } catch (error) {
          console.warn('上传已完成，但本地文件清理失败：', error)
        }
      } catch (error) {
        if (!isTaskRunnable(taskId, version) || isAbortError(error)) return

        updateTask(taskId, {
          status: 'mediaPending',
          errorMessage: error instanceof Error ? error.message : '媒资登记失败，可重试',
        })
      } finally {
        untrackRequest(taskId, request as CancelableRequest)
      }
    }

    const uploadMissingChunks = async (taskId: string, file: File, version: number) => {
      const pickNextChunk = () => getTask(taskId)?.chunkStats.find(chunk => chunk.stat === CHUNKUNUPLOAD)

      const worker = async () => {
        while (isTaskRunnable(taskId, version)) {
          const chunk = pickNextChunk()
          if (!chunk) return

          chunk.stat = CHUNKUPLOADING

          const uploadRuntime = runtimeMap.get(taskId)

          const blob = file.slice(
            chunk.chunkIndex * CHUNKSIZE,
            (chunk.chunkIndex + 1) * CHUNKSIZE,
          )
          const request = trackRequest(
            taskId,
            chunkAPI(getTask(taskId)!.fileHash!,
              chunk.chunkIndex,
              blob,
              (bytes) => {
                if (!isTaskRunnable(taskId, version)) return

                uploadRuntime!.uploadingBytes.set(chunk.chunkIndex, bytes)
              }
            )
          )

          try {
            await request
            if (!isTaskRunnable(taskId, version)) return
            chunk.stat = CHUNKUPLOADED

            uploadRuntime!.completedBytes += blob.size

            updateTask(taskId, {})
          } catch (error) {
            if (!isTaskRunnable(taskId, version) || isAbortError(error)) return
            chunk.stat = CHUNKUPLOADFAIL
            updateTask(taskId, {errorMessage: `第 ${chunk.chunkIndex + 1} 片上传失败`})
          } finally {
            uploadRuntime!.uploadingBytes.delete(chunk.chunkIndex)

            untrackRequest(taskId, request as CancelableRequest)
          }
        }
      }

      await Promise.all(Array.from({length: CONCURRENCY}, () => worker()))
      if (!isTaskRunnable(taskId, version)) return

      const task = getTask(taskId)
      if (!task) return

      if (task.chunkStats.some(chunk => chunk.stat !== CHUNKUPLOADED)) {
        updateTask(taskId, {status: 'failed'})
        return
      }

      updateTask(taskId, {status: 'merging', errorMessage: null})
      const mergeRequest = trackRequest(taskId, mergeAPI(task.fileHash!, task.fileName, task.totalChunks))

      try {
        const response = await mergeRequest
        if (!isTaskRunnable(taskId, version)) return

        updateTask(taskId, {fileUrl: response.data.url, status: 'mediaPending'})
        await registerMedia(taskId, file.size, version)
      } finally {
        untrackRequest(taskId, mergeRequest as CancelableRequest)
      }
    }

    const verifyAndRun = async (taskId: string, file: File, version: number) => {
      const task = getTask(taskId)
      if (!task?.fileHash || !isTaskRunnable(taskId, version)) return

      const verifyRequest = trackRequest(taskId, verifyAPI(task.fileHash, task.fileName, task.totalChunks))
      let response
      try {
        response = await verifyRequest
      } finally {
        untrackRequest(taskId, verifyRequest as CancelableRequest)
      }

      if (!isTaskRunnable(taskId, version)) return

      if (response.data.uploaded) {
        updateTask(taskId, {
          fileUrl: response.data.url,
          isInstant: true,
          status: 'mediaPending',
          errorMessage: null,
          chunkStats: createChunkStats(task.totalChunks, Array.from({length: task.totalChunks}, (_, index) => index)),
        })
        await registerMedia(taskId, file.size, version)
        return
      }

      const uploadedIndexes = Array.isArray(response.data.uploadedChunks)
        ? (response.data.uploadedChunks as unknown[]).filter((index): index is number =>
          typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < task.totalChunks,
        )
        : []

      updateTask(taskId, {
        chunkStats: createChunkStats(task.totalChunks, uploadedIndexes),
        status: 'uploading',
        errorMessage: null,
      })

      initRuntime(taskId, file.size, uploadedIndexes)

      await uploadMissingChunks(taskId, file, version)
    }

    const runTask = async (taskId: string, options: { forceHash?: boolean } = {}) => {
      if (runningTasks.has(taskId)) return

      const task = getTask(taskId)
      if (!task || task.status === 'completed') return

      const userId = currentUserId()
      if (!userId || task.ownerUserId !== userId) return

      const version = nextRunVersion(taskId)
      runningTasks.add(taskId)

      try {
        if (task.status === 'mediaPending' && task.fileHash && task.fileUrl) {
          await registerMedia(taskId, task.fileSize, version)
          return
        }

        const file = await getTaskFile(task)
        if (!isTaskRunnable(taskId, version)) return

        if (!task.fileHash || options.forceHash) {
          updateTask(taskId, {status: 'hashing', errorMessage: null, fileHash: null})
          const fileHash = await calculateHash(taskId, file, version)
          if (!isTaskRunnable(taskId, version)) return
          updateTask(taskId, {fileHash})
        }

        await verifyAndRun(taskId, file, version)
      } catch (error) {
        if (!isTaskRunnable(taskId, version) || isAbortError(error)) return

        console.error('上传任务失败：', error)
        updateTask(taskId, {
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : '上传失败，请重试',
        })
      } finally {
        // 暂停后又恢复时，旧执行链不能删除新执行链的运行标记。
        if (isCurrentRun(taskId, version)) runningTasks.delete(taskId)
      }
    }

    const creatingTaskForOwners = new Set<string>()

    const createTask = async (file: File) => {
      const userId = currentUserId()
      if (!userId) throw new Error('请先登录后再上传文件')
      if (creatingTaskForOwners.has(userId)) {
        throw new Error('正在创建上传任务，请稍候')
      }

      creatingTaskForOwners.add(userId)
      try {
        if (file.size === 0) {
          throw new Error('不支持上传空文件')
        }

        const hasActiveTask = Object.values(tasks.value).some(task =>
          task.ownerUserId === userId && task.status !== 'completed',
        )
        if (hasActiveTask) {
          throw new Error('当前已有未完成上传任务，请先完成或移除后再选择文件')
        }

        const taskId = createTaskId()
        await saveUploadFile(taskId, file)

        const task: UploadTask = {
          taskId,
          ownerUserId: userId,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
          lastModified: file.lastModified,
          totalChunks: Math.ceil(file.size / CHUNKSIZE),
          fileHash: null,
          chunkStats: createChunkStats(Math.ceil(file.size / CHUNKSIZE)),
          status: 'hashing',
          isInstant: false,
          fileUrl: null,
          errorMessage: null,
          createdAt: now(),
          updatedAt: now(),
        }

        tasks.value[taskId] = task
        activeTaskId.value = taskId
        void runTask(taskId)
      } finally {
        creatingTaskForOwners.delete(userId)
      }
    }

    const pauseTask = (taskId: string) => {
      const task = getTask(taskId)
      if (!task || task.status === 'completed') return

      nextRunVersion(taskId)
      runningTasks.delete(taskId)
      const hashWorker = hashWorkers.get(taskId)
      hashWorker?.terminate()
      hashWorkers.delete(taskId)
      hashRejectors.get(taskId)?.(new Error('哈希计算已取消'))
      hashRejectors.delete(taskId)

      const requests = activeRequests.get(taskId)
      requests?.forEach(request => request.cancel('上传已暂停'))
      activeRequests.delete(taskId)

      task.chunkStats.forEach(chunk => {
        if (chunk.stat === CHUNKUPLOADING) chunk.stat = CHUNKUNUPLOAD
      })

      runtimeMap.get(taskId)?.uploadingBytes.clear()

      updateTask(taskId, {status: 'paused', errorMessage: null})
    }

    const resumeTask = async (taskId: string) => {
      const task = getTask(taskId)
      if (!task || task.status === 'completed') return

      if (task.status === 'failed') {
        task.chunkStats.forEach(chunk => {
          if (chunk.stat === CHUNKUPLOADFAIL) chunk.stat = CHUNKUNUPLOAD
        })
      }
      await runTask(taskId)
    }

    const retryTask = async (taskId: string) => {
      await resumeTask(taskId)
    }

    const removeTask = async (taskId: string) => {
      pauseTask(taskId)
      await deleteUploadFile(taskId)
      delete tasks.value[taskId]

      runtimeMap.delete(taskId)

      if (activeTaskId.value === taskId) {
        activeTaskId.value = Object.values(tasks.value)
          .filter(task => task.ownerUserId === currentUserId())
          .sort((a, b) => b.updatedAt - a.updatedAt)[0]?.taskId ?? null
      }
    }

    const restoreTasks = async () => {
      const userId = currentUserId()
      if (!userId || restoredOwners.has(userId)) return
      restoredOwners.add(userId)

      const userTasks = Object.values(tasks.value)
        .filter(task => task.ownerUserId === userId)
        .sort((a, b) => b.updatedAt - a.updatedAt)

      if (!activeTaskId.value || !tasks.value[activeTaskId.value] || tasks.value[activeTaskId.value].ownerUserId !== userId) {
        activeTaskId.value = userTasks[0]?.taskId ?? null
      }

      await Promise.all(userTasks.map(async task => {
        if (task.status === 'completed') return

        userTasks.forEach(task => {
          const uploadedChunkIndexes = task.chunkStats.filter(chunk => chunk.stat === CHUNKUPLOADED).map(chunk => chunk.chunkIndex)
          initRuntime(task.taskId, task.fileSize, uploadedChunkIndexes)
        })

        // 该状态只差创建媒资记录，不依赖本地 File；刷新后可安全地自动补偿。
        if (task.status === 'mediaPending') {
          void runTask(task.taskId)
          return
        }

        try {
          await getTaskFile(task)
        } catch (error) {
          updateTask(task.taskId, {
            status: 'failed',
            errorMessage: error instanceof Error ? error.message : '本地文件恢复失败',
          })
          return
        }

        if (['hashing', 'uploading', 'merging'].includes(task.status)) {
          void runTask(task.taskId)
        }
      }))
    }

    const pauseActiveTasks = () => {
      Object.values(tasks.value).forEach(task => {
        if (['hashing', 'uploading', 'merging', 'mediaPending'].includes(task.status)) {
          pauseTask(task.taskId)
        }
      })
    }

    const getUploadedBytes = (taskId: string): number => {
      const uploadRuntime = runtimeMap.get(taskId)
      if (!uploadRuntime) return 0
      const uploadingBytes = [...uploadRuntime!.uploadingBytes.values()].reduce((sum, chunk) => sum += chunk, 0)
      return uploadRuntime.completedBytes + uploadingBytes
    }

    return {
      tasks,
      activeTaskId,
      activeTask,
      visibleTasks,
      createTask,
      pauseTask,
      resumeTask,
      retryTask,
      removeTask,
      restoreTasks,
      pauseActiveTasks,
      getUploadedBytes,
    }
  },
  {
    persist: {
      key: 'relay-upload-tasks',
      pick: ['tasks', 'activeTaskId'],
    },
  },
)
