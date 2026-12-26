import dayjs from 'dayjs'
import type { CommonStatus, SysDict, SysMenu, SysRole, SysUser } from '@/types'

/** Mock 租户 */
export interface MockTenant {
  id: number
  code: string
  name: string
  status: CommonStatus
}

/** Mock 用户（内部数据含密码，接口返回前需剔除） */
export type MockUser = SysUser & { password: string }

const now = dayjs()
const timeAgo = (days: number): string => now.subtract(days, 'day').format('YYYY-MM-DD HH:mm:ss')

/* ------------------------------ 租户种子数据 ------------------------------ */

const seedTenants: MockTenant[] = [
  { id: 1, code: 'default', name: '默认租户', status: 1 },
  { id: 2, code: 'demo', name: '演示租户', status: 1 },
  { id: 3, code: 'paused', name: '已停用租户', status: 0 },
]

/* ------------------------------ 菜单/权限种子数据 ------------------------------ */

function button(id: number, parentId: number, name: string, permission: string, sort: number): SysMenu {
  return {
    id,
    parentId,
    name,
    type: 'button',
    permission,
    sort,
    visible: true,
    status: 1,
    createTime: timeAgo(180),
  }
}

/** 菜单为平台级配置，各租户共享，通过角色 menuIds 控制可见范围 */
const seedMenus: SysMenu[] = [
  {
    id: 1,
    parentId: 0,
    name: '工作台',
    type: 'menu',
    path: '/dashboard',
    component: 'dashboard/index',
    icon: 'SpeedometerOutline',
    permission: 'dashboard:view',
    sort: 1,
    visible: true,
    status: 1,
    createTime: timeAgo(180),
  },
  {
    id: 2,
    parentId: 0,
    name: '系统管理',
    type: 'directory',
    path: '/system',
    icon: 'SettingsOutline',
    sort: 2,
    visible: true,
    status: 1,
    createTime: timeAgo(180),
  },
  {
    id: 3,
    parentId: 2,
    name: '用户管理',
    type: 'menu',
    path: '/system/user',
    component: 'system/user/index',
    icon: 'PeopleOutline',
    permission: 'system:user:list',
    sort: 1,
    visible: true,
    status: 1,
    createTime: timeAgo(180),
  },
  button(4, 3, '用户新增', 'system:user:add', 1),
  button(5, 3, '用户编辑', 'system:user:edit', 2),
  button(6, 3, '用户删除', 'system:user:delete', 3),
  button(7, 3, '重置密码', 'system:user:resetPwd', 4),
  {
    id: 8,
    parentId: 2,
    name: '角色管理',
    type: 'menu',
    path: '/system/role',
    component: 'system/role/index',
    icon: 'ShieldCheckmarkOutline',
    permission: 'system:role:list',
    sort: 2,
    visible: true,
    status: 1,
    createTime: timeAgo(180),
  },
  button(9, 8, '角色新增', 'system:role:add', 1),
  button(10, 8, '角色编辑', 'system:role:edit', 2),
  button(11, 8, '角色删除', 'system:role:delete', 3),
  button(12, 8, '分配权限', 'system:role:assign', 4),
  {
    id: 13,
    parentId: 2,
    name: '菜单管理',
    type: 'menu',
    path: '/system/menu',
    component: 'system/menu/index',
    icon: 'MenuOutline',
    permission: 'system:menu:list',
    sort: 3,
    visible: true,
    status: 1,
    createTime: timeAgo(180),
  },
  button(14, 13, '菜单新增', 'system:menu:add', 1),
  button(15, 13, '菜单编辑', 'system:menu:edit', 2),
  button(16, 13, '菜单删除', 'system:menu:delete', 3),
  {
    id: 17,
    parentId: 2,
    name: '字典管理',
    type: 'menu',
    path: '/system/dict',
    component: 'system/dict/index',
    icon: 'BookOutline',
    permission: 'system:dict:list',
    sort: 4,
    visible: true,
    status: 1,
    createTime: timeAgo(180),
  },
  button(18, 17, '字典新增', 'system:dict:add', 1),
  button(19, 17, '字典编辑', 'system:dict:edit', 2),
  button(20, 17, '字典删除', 'system:dict:delete', 3),
]

const allMenuIds = seedMenus.map((item) => item.id)

/* ------------------------------ 角色种子数据 ------------------------------ */

const seedRoles: SysRole[] = [
  // 默认租户（default）
  {
    id: 1,
    tenantId: 1,
    name: '超级管理员',
    code: 'admin',
    description: '拥有系统全部菜单与操作权限',
    sort: 1,
    status: 1,
    menuIds: [...allMenuIds],
    createTime: timeAgo(200),
  },
  {
    id: 2,
    tenantId: 1,
    name: '运营人员',
    code: 'operator',
    description: '可访问工作台、维护用户信息与查看字典',
    sort: 2,
    status: 1,
    // 工作台 + 系统管理目录 + 用户管理(查询/新增/编辑) + 字典管理(查询)
    menuIds: [1, 2, 3, 4, 5, 17],
    createTime: timeAgo(150),
  },
  {
    id: 3,
    tenantId: 1,
    name: '普通用户',
    code: 'common',
    description: '仅可访问工作台',
    sort: 3,
    status: 1,
    menuIds: [1],
    createTime: timeAgo(120),
  },
  // 演示租户（demo）：与默认租户隔离，角色、用户、字典均为独立数据
  {
    id: 101,
    tenantId: 2,
    name: '超级管理员',
    code: 'admin',
    description: '演示租户超级管理员',
    sort: 1,
    status: 1,
    menuIds: [...allMenuIds],
    createTime: timeAgo(90),
  },
  {
    id: 102,
    tenantId: 2,
    name: '运营人员',
    code: 'operator',
    description: '演示租户运营人员',
    sort: 2,
    status: 1,
    menuIds: [1, 2, 3, 4, 5, 17],
    createTime: timeAgo(80),
  },
]

/* ------------------------------ 用户种子数据 ------------------------------ */

interface SeedUser {
  username: string
  nickname: string
  password?: string
  email: string
  phone: string
  roleIds: number[]
  status?: CommonStatus
  remark?: string
  days: number
}

const seedUserConfigs: SeedUser[] = [
  { username: 'admin', nickname: '系统管理员', password: 'admin123', email: 'admin@example.com', phone: '13800000001', roleIds: [1], remark: '内置超级管理员', days: 200 },
  { username: 'operator', nickname: '运营专员', password: 'operator123', email: 'operator@example.com', phone: '13800000002', roleIds: [2], remark: '运营演示账号', days: 150 },
  { username: 'user', nickname: '普通用户', password: 'user123', email: 'user@example.com', phone: '13800000003', roleIds: [3], remark: '普通演示账号', days: 120 },
  { username: 'zhangwei', nickname: '张伟', email: 'zhangwei@example.com', phone: '13800000004', roleIds: [2], days: 96 },
  { username: 'lina', nickname: '李娜', email: 'lina@example.com', phone: '13800000005', roleIds: [2], days: 88 },
  { username: 'wangfang', nickname: '王芳', email: 'wangfang@example.com', phone: '13800000006', roleIds: [3], days: 80 },
  { username: 'liuyang', nickname: '刘洋', email: 'liuyang@example.com', phone: '13800000007', roleIds: [3], days: 72 },
  { username: 'chenjing', nickname: '陈静', email: 'chenjing@example.com', phone: '13800000008', roleIds: [2], days: 64 },
  { username: 'yangfan', nickname: '杨帆', email: 'yangfan@example.com', phone: '13800000009', roleIds: [3], status: 0, remark: '已离职', days: 56 },
  { username: 'zhaomin', nickname: '赵敏', email: 'zhaomin@example.com', phone: '13800000010', roleIds: [2], days: 48 },
  { username: 'huanglei', nickname: '黄磊', email: 'huanglei@example.com', phone: '13800000011', roleIds: [3], days: 40 },
  { username: 'zhouting', nickname: '周婷', email: 'zhouting@example.com', phone: '13800000012', roleIds: [2], days: 32 },
  { username: 'wuhao', nickname: '吴昊', email: 'wuhao@example.com', phone: '13800000013', roleIds: [3], status: 0, remark: '账号已停用', days: 24 },
  { username: 'xuli', nickname: '徐丽', email: 'xuli@example.com', phone: '13800000014', roleIds: [3], days: 16 },
  { username: 'sunpeng', nickname: '孙鹏', email: 'sunpeng@example.com', phone: '13800000015', roleIds: [2], days: 8 },
]

const demoUserConfigs: SeedUser[] = [
  { username: 'admin', nickname: '演示租户管理员', password: 'admin123', email: 'admin@demo.example.com', phone: '13900000001', roleIds: [101], remark: '演示租户内置管理员', days: 90 },
  { username: 'operator', nickname: '演示运营专员', password: 'operator123', email: 'operator@demo.example.com', phone: '13900000002', roleIds: [102], remark: '演示租户运营账号', days: 60 },
  { username: 'chenxi', nickname: '陈曦', email: 'chenxi@demo.example.com', phone: '13900000003', roleIds: [102], days: 20 },
]

function toMockUsers(configs: SeedUser[], tenantId: number, idOffset: number): MockUser[] {
  return configs.map((item, index) => ({
    id: idOffset + index,
    tenantId,
    username: item.username,
    nickname: item.nickname,
    password: item.password ?? '123456',
    email: item.email,
    phone: item.phone,
    status: item.status ?? 1,
    roleIds: item.roleIds,
    remark: item.remark ?? '',
    createTime: timeAgo(item.days),
    lastLoginTime: index < 3 ? timeAgo(0) : timeAgo(Math.floor(item.days / 3)),
  }))
}

const seedUsers: MockUser[] = [
  ...toMockUsers(seedUserConfigs, 1, 1),
  ...toMockUsers(demoUserConfigs, 2, 101),
]

/* ------------------------------ 字典种子数据 ------------------------------ */

const seedDicts: SysDict[] = [
  { id: 1, tenantId: 1, dictName: '用户性别', dictType: 'user_gender', status: 1, remark: '用户性别枚举', createTime: timeAgo(180) },
  { id: 2, tenantId: 1, dictName: '用户状态', dictType: 'user_status', status: 1, remark: '用户账号启用状态', createTime: timeAgo(175) },
  { id: 3, tenantId: 1, dictName: '菜单类型', dictType: 'menu_type', status: 1, remark: '目录 / 菜单 / 按钮', createTime: timeAgo(170) },
  { id: 4, tenantId: 1, dictName: '公告类型', dictType: 'notice_type', status: 1, remark: '通知 / 公告 / 提醒', createTime: timeAgo(160) },
  { id: 5, tenantId: 1, dictName: '订单状态', dictType: 'order_status', status: 1, remark: '订单流转状态', createTime: timeAgo(150) },
  { id: 6, tenantId: 1, dictName: '支付方式', dictType: 'pay_method', status: 0, remark: '暂未启用', createTime: timeAgo(140) },
  { id: 101, tenantId: 2, dictName: '订单状态', dictType: 'order_status', status: 1, remark: '演示租户订单状态', createTime: timeAgo(70) },
  { id: 102, tenantId: 2, dictName: '支付方式', dictType: 'pay_method', status: 1, remark: '演示租户支付方式', createTime: timeAgo(60) },
]

/* ------------------------------ 可变数据库（内存态，刷新后重置） ------------------------------ */

export const db = {
  tenants: seedTenants,
  users: seedUsers,
  roles: seedRoles,
  menus: seedMenus,
  dicts: seedDicts,
  ids: {
    user: 1000,
    role: 1000,
    menu: 100,
    dict: 1000,
  },
}

export type MockCollection = keyof typeof db.ids

export function nextId(collection: MockCollection): number {
  db.ids[collection] += 1
  return db.ids[collection]
}
