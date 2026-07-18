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

export const chunkAPI = (fileHash: string, chunkIndex: number, chunk: Blob) => {
  const fd = new FormData()
  fd.append('chunk', chunk)
  fd.append('fileHash', fileHash)
  fd.append('chunkIndex', String(chunkIndex))
  return request({
    url: '/upload/chunk',
    method: 'POST',
    data: fd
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
