import {CHUNKSIZE} from "@/views/upload/enums/uploadStats.ts";
import SparkMD5 from 'spark-md5'

// 分块计算大文件hash
self.onmessage = async function (e) {
  const file = e.data as File

  if (!file) {
    self.postMessage(null)
    return
  }

  const fileSize = file.size
  let start = 0
  const spark = new SparkMD5.ArrayBuffer()

  while(true) {
    if (start >= fileSize) {
      const hexHash = spark.end()
      self.postMessage(hexHash)
      return
    }
    const buf = await file.slice(start, start + CHUNKSIZE).arrayBuffer()
    spark.append(buf)
    start += CHUNKSIZE
  }
}
