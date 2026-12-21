import { onMounted, reactive, ref, type Ref } from 'vue'
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from '@/constants'
import type { PageQuery, PageResult } from '@/types'

export interface UseTableOptions {
  /** 是否在组件挂载时立即请求数据，默认 true */
  immediate?: boolean
  defaultPageSize?: number
}

/**
 * 列表页通用逻辑：查询条件、分页、加载状态、请求与重置
 *
 * @example
 * const { loading, list, query, pagination, fetchData, search, reset } = useTable(
 *   getUserPage,
 *   { keyword: '', status: null },
 * )
 */
export function useTable<T, Q extends Record<string, any>>(
  fetchApi: (params: Q & PageQuery) => Promise<PageResult<T>>,
  defaultQuery: Q = {} as Q,
  options: UseTableOptions = {},
) {
  const { immediate = true, defaultPageSize = DEFAULT_PAGE_SIZE } = options
  const loading = ref(false)
  const list = ref([]) as Ref<T[]>
  const query = reactive({ ...defaultQuery }) as Q

  const pagination = reactive({
    page: 1,
    pageSize: defaultPageSize,
    itemCount: 0,
    showSizePicker: true,
    pageSizes: PAGE_SIZES,
    onChange: (page: number) => {
      pagination.page = page
      void fetchData()
    },
    onUpdatePageSize: (pageSize: number) => {
      pagination.pageSize = pageSize
      pagination.page = 1
      void fetchData()
    },
  })

  async function fetchData(): Promise<void> {
    loading.value = true
    try {
      const result = await fetchApi({
        ...query,
        page: pagination.page,
        pageSize: pagination.pageSize,
      } as Q & PageQuery)
      list.value = result.list
      pagination.itemCount = result.total
      // 当前页数据被删空时自动回退到最后一页
      if (result.list.length === 0 && result.total > 0 && pagination.page > 1) {
        pagination.page = Math.max(1, Math.ceil(result.total / pagination.pageSize))
        await fetchData()
      }
    } finally {
      loading.value = false
    }
  }

  /** 条件查询：重置到第一页 */
  function search(): void {
    pagination.page = 1
    void fetchData()
  }

  /** 重置查询条件并重新加载 */
  function reset(): void {
    Object.assign(query, defaultQuery)
    pagination.page = 1
    void fetchData()
  }

  onMounted(() => {
    if (immediate) void fetchData()
  })

  return { loading, list, query, pagination, fetchData, search, reset }
}
