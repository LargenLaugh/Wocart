import { defineExtension } from "@wocart/extension";

const label = (text: string) => ({ ar: text, en: text, fr: text });

export const passport = defineExtension({
  key: "ga4",
  name: "Google Analytics 4",
  version: "1.0.0",
  platform: ">=10.12.0 <11.0.0",
  publisher: "WoCart MT",
  about: label("所有前台域名共用一个 GA4 数据流。顾客同意后记录浏览与购物行为，下单成功记购买，签收和退款单独记录。"),
  permissions: {},
  hosts: ["www.google-analytics.com"],
  scopes: ["orders:read"],
  storage: { dispatched: {}, withdrawn: {} },
  settings: {
    measurementId: {
      type: "text",
      maxLength: 24,
      label: label("衡量 ID"),
      hint: label("填写网站数据流的 G- 开头的 ID。设置密钥并开启应用后生效。请在 GA4 数据流中关闭跨域衡量和自动增强型衡量。"),
    },
  },
  secrets: {
    API_SECRET: label("衡量协议 API 密钥（在同一网站数据流中创建，仅用于服务端发送订单事件）"),
  },
});
