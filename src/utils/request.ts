import type {AxiosRequestConfig} from "axios";
import httpInstance from "@/utils/http.ts";

export interface CancelablePromise<T> extends Promise<T> {
  cancel: (reason?: string) => void,
}

export function request<T = any>(config: AxiosRequestConfig): CancelablePromise<T> {
  let cancel = (_reason?: string) => {}

  if (!config.signal) {
    const controller = new AbortController()
    config.signal = controller.signal
    cancel = (reason?: string) => controller.abort(reason)
  }

  const promise = httpInstance(config) as CancelablePromise<T>
  promise.cancel = cancel
  return promise
}



