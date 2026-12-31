# Omnisend 同步应用

本应用在商店服务端使用 [Omnisend 2026-03-15 API](https://api-docs.omnisend.com/reference/overview)。所有域名共用一个品牌。店铺订单和商品分别启用，安装后默认均关闭。

## 安装和配置

从 WoCart 根目录执行以下命令，应用本身只安装公开版 WoCart 扩展 SDK。测试工具、React 和图标库由仓库提供。

```sh
npm ci --prefix integrations/omnisend --legacy-peer-deps --ignore-scripts
npm run extensions -- add ./integrations/omnisend
npm run extensions -- check
npm --prefix integrations/omnisend run typecheck
npm --prefix integrations/omnisend test
```

重新构建服务端与后台。管理员在「应用 → 扩展 → Omnisend」审阅权限并启用应用，在密钥区域保存品牌 API Key。也可以用 Worker 密钥 `EXT_OMNISEND__API_KEY`，它的优先级更高。管理屏位于 `/ext/omnisend`，管理权限为 `omnisend:manage`，操作订单和商品还分别需要 `orders:read` 与 `products:read`。

「测试连接」仅调用商品列表读取接口，不创建联系人或写入事件。还需授予商品和事件写入权限。开启同步前检查目标品牌的自动化流程，尤其是下单和发货通知，避免与商家其他发信渠道重复。本应用不创建邮件、工作流或事务通知。

## 同步行为

- 下单、付款、取消、实际退款、发货使用 [推荐的订单事件](https://api-docs.omnisend.com/docs/migrate-from-v3-to-v2026-03-15)。每笔下单附带一笔订单事件及每行一笔商品事件。货到付款下单时为待付款，签收不代替付款。金额沿用该笔订单的货币和金额单位。
- 通过事件中的邮箱创建或更新联系人。订单的原域名以 `source-domain:shop.example.com` 标签保留，查单链接也指向该域名。仅在下单时明确同意营销才发送邮箱订阅请求，未勾选时保留现有订阅状态。没有邮箱或属于测试付款的订单会跳过。没有启用前的历史事件不自动补发。
- 应用管理页提供状态统计、失败过滤和单笔重试。响应成功表示远端接口已接收，不代表自动化已执行。订单同步关闭时暂停队列并忽略期间的新事件，重新开启后继续处理已有待办。
- 每个业务事件用独立记录保存进度。已推送部分不会随失败行重发。限流按退避时间重试，待办由商店每五分钟的计划任务处理。请求超时、中断或响应不明确时，先在 Omnisend 验证是否已经收到再决定是否重试。[官方事件接口](https://api-docs.omnisend.com/reference/post_events) 提示事件标识和时间的去重不保障实时自动化。待推送数据在本店插件专属存储中保留到成功，完成后清除载荷，保留订单号和状态供核查。
- 商品目录可手动重新同步，自动模式每六小时启动一次。每次调度处理最多 15 个商品，后续页面在下一轮继续。商品链接使用店铺默认域名。新草稿不上传，曾经同步过的下架商品标记为不可用。已从商店彻底删除的商品不自动删除远端记录。
