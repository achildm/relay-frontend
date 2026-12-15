const DATABASE_NAME = 'relay-upload'
const DATABASE_VERSION = 1
const FILE_STORE = 'files'

const openDatabase = (): Promise<IDBDatabase> => new Promise((resolve, reject) => {
  if (!('indexedDB' in window)) {
    reject(new Error('当前浏览器不支持 IndexedDB，无法在刷新后恢复上传文件'))
    return
  }

  const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION)

  request.onupgradeneeded = () => {
    const database = request.result
    if (!database.objectStoreNames.contains(FILE_STORE)) {
      database.createObjectStore(FILE_STORE)
    }
  }

  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error ?? new Error('无法打开本地上传文件存储'))
})

const runTransaction = async <T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> => {
  const database = await openDatabase()

  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(FILE_STORE, mode)
      const request = operation(transaction.objectStore(FILE_STORE))
      let result!: T
      let settled = false

      const fail = (error: Error) => {
        if (settled) return
        settled = true
        reject(error)
      }

      request.onsuccess = () => {
        result = request.result
      }
      request.onerror = () => fail(request.error ?? new Error('本地上传文件操作失败'))
      transaction.oncomplete = () => {
        if (!settled) {
          settled = true
          resolve(result)
        }
      }
      transaction.onerror = () => fail(transaction.error ?? new Error('本地上传文件操作失败'))
      transaction.onabort = () => fail(transaction.error ?? new Error('本地上传文件操作已取消'))
    })
  } finally {
    database.close()
  }
}

export const saveUploadFile = (taskId: string, file: File) =>
  runTransaction('readwrite', store => store.put(file, taskId))

export const getUploadFile = (taskId: string) =>
  runTransaction<File | undefined>('readonly', store => store.get(taskId))

export const deleteUploadFile = (taskId: string) =>
  runTransaction<undefined>('readwrite', store => store.delete(taskId))
