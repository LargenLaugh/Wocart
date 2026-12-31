# 同一店铺的多域名与应用

店铺的商品、库存、订单和客户由同一个 API 和 D1 管理。前台按当前域名保留购物车、浏览器会话和统计授权。分享商品和同步商品目录时用默认域名。顾客从其他已启用域名也可以用订单号和手机号查单。

## 新店安装

使用 Node.js 24，在已安装根目录依赖的工作区执行。插件安装清单由本机生成，复制仓库后需要为新店重新安装。保留店铺已安装的 Studio 和其他应用。

```sh
npm ci --prefix integrations/ga4 --legacy-peer-deps --ignore-scripts
npm ci --prefix integrations/omnisend --legacy-peer-deps --ignore-scripts
npm run extensions -- add ./integrations/ga4
npm run extensions -- add ./integrations/omnisend
npm run extensions -- check
```

按店铺原有流程运行 D1 迁移、重建 API、后台和前台。发货和来源域名分别使用迁移 0108、0109。服务端需要原有的事件队列和定时任务。两个本地应用需要管理员在「应用」中审阅权限并开启。请为每个新店独立配置密钥、默认语言、货币和时区。

## 前台域名

1. 进入「设置 → 域名管理」，先登记当前前台域名，再添加其他域名。启用域名管理后，未登记或已停用的域名无法访问前台。默认域名要先更换再停用。
2. 在 Cloudflare 将所有前台域名绑定到同一个前台 Worker。查看各域名商品、结账、查单和语言选择。检查现有的 DNS、重定向规则与证书。后台的最近访问时间用于辅助判断是否有请求抵达。
3. 如需从后台发起绑定，在 API Worker 上设置 `STOREFRONT_ACCOUNT_ID`、`STOREFRONT_WORKER`（前台 Worker 名称）、`STOREFRONT_ZONES`（完整主机名到区域 ID 的 JSON 对象）和机密变量 `STOREFRONT_BINDING_TOKEN`。例如两个店铺域名可以分别指向同一区域。只为要管理的域名配置权限。先检查绑定，确认无已有记录或绑定冲突后再手动确认接入。
4. 停用域名不会删除 DNS 或转发旧链接。停用前确认购物中的顾客和已经发送的查单链接是否还需要该域名。

## 业务操作

- 在「配送 → 物流商管理」创建外部物流商，配置 HTTPS 查件地址，使用 `{tracking_number}` 代表运单号。在订单待发货时填写，或到「配送 → 批量导入发货」用 Excel 或 CSV 模板预览后导入。已有运单从「发货记录」单独更正。原有接口在高级设置中。
- 顾客下单必须填写邮箱。营销选择默认为未勾选，与浏览统计授权分开。详见 [Omnisend](./omnisend/README.md) 与 [Google Analytics 4](./ga4/README.md)。同一店铺的各域名共用一个品牌和一个数据流。
- 单独的事务邮件尚未接入。以后可订阅 `order.created`、`shipment.handed_off` 和 `shipment.tracking_updated`，在外部系统校验签名并按事件 ID 去重。发货与更正使用不同事件。
