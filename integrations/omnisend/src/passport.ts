import { defineExtension } from "@wocart/extension";

export const zh = (label: string) => ({ ar: label, en: label, fr: label });

export const passport = defineExtension({
  key: "omnisend",
  name: "Omnisend",
  version: "1.0.0",
  publisher: "WoCart MT",
  platform: ">=10.12.0 <11.0.0",
  about: zh("向同一品牌同步订单、商品和联系人，按来源域名标记。"),
  permissions: { manage: zh("管理同步、测试连接和重试失败任务") },
  scopes: ["orders:read", "products:read"],
  hosts: ["api.omnisend.com"],
  secrets: { API_KEY: zh("Omnisend 品牌 API Key，需具备事件写入和商品读写权限。") },
  settings: {
    enabled: {
      type: "switch",
      default: false,
      label: zh("启用订单同步"),
      hint: zh("同步启用后的订单及其联系人、付款、发货、取消和退款事件。请先检查目标品牌的自动化流程，避免意外发信。"),
    },
    catalog: {
      type: "switch",
      default: false,
      label: zh("自动同步商品目录"),
      hint: zh("每 6 小时更新一次商品目录。共用店铺默认域名。关闭后仍可手动同步。"),
    },
  },
  storage: {
    jobs: { indexes: ["state", "due"] },
    catalog: {},
    products: {},
  },
});
