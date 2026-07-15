import type { Directive } from "vue"
import {useUserStore} from "@/store/useUserStore.ts";

export const permisson: Directive = {
  mounted(el: HTMLElement, binding) {
    if (!useUserStore().hasPermission(binding.value)) {
      el.parentNode?.removeChild(el)
    }
  }
}
