import {request} from "@/utils/request.ts";

export const verifyAPI = (fileHash: string, fileName: string, totalChunks: number) => {
  return request({
    url: '/upload/verify',
    method: 'POST',
    data: {
      fileHash,
      fileName,
      totalChunks
    }
  })
}

export const chunkAPI = (
  fileHash: string,
  chunkIndex: number,
  chunk: Blob,
  onProgress: (bytes: number) => void
) => {
  const fd = new FormData()
  fd.append('chunk', chunk)
  fd.append('fileHash', fileHash)
  fd.append('chunkIndex', String(chunkIndex))
  return request({
    url: '/upload/chunk',
    method: 'POST',
    data: fd,
    onUploadProgress: (event) => {
      const uploadedBytes = (event.progress ?? 0) * chunk.size
      onProgress(uploadedBytes)
    }
  })
}

export const mergeAPI = (fileHash: string, fileName: string, totalChunks: number) => {
  return request({
    url: '/upload/merge',
    method: 'POST',
    data: {
      fileHash,
      fileName,
      totalChunks
    }
  })
}
