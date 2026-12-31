# Google Analytics 4

店铺根目录依次运行 `npm ci --prefix integrations/ga4 --legacy-peer-deps --ignore-scripts` 和 `npm run extensions -- add ./integrations/ga4`，再重新构建 API、后台和前台。安装后在后台「应用」启用 Google Analytics 4，填写网站数据流的衡量 ID（G- 开头）和对应的衡量协议 API 密钥。各域名共享这两个配置。没有启用或配置不完整时，前台配置不提供 ID。密钥仅留在服务端。

在 GA4 的该数据流中关闭跨域衡量和增强型衡量，避免不同域名共享身份、重复浏览量或自动采集带表单信息的网址。前台在顾客同意后加载 Google 代码，以当前主机的 Cookie 保存选择和客户端标识。顾客可以在页面下方修改授权。撤销后浏览器停止统计并清除标识，还会向店铺发送撤销请求。服务器接收请求后，会跳过该标识的后续事件。网络中断时，本地撤销仍生效，服务端可能未收到。

- 浏览器发送 page_view、view_item_list、select_item、view_item、add_to_cart、remove_from_cart、view_cart、begin_checkout。
- 下单成功的 order.created 事件由插件异步发送 purchase，商品优惠后金额与运费分开上报。只使用实际取得的 GA 会话 ID，暂未取得时省略该参数。签收上报独立的 order_delivered，只有实际退款才发送 refund。
- 统一使用 source_domain 区分来源域名，可将其注册为事件范围的自定义维度。订单使用 transaction_id 区分，相同订单的 purchase 或同一业务事件重试时检查投递记录。超过 72 小时的事件不回填。
- 通过 Google API 返回的成功状态只能确认 HTTP 请求被接收，不能证明报表入库。发布后需用测试数据流核对真实上报。

插件目录使用 Node.js 24 执行 `npm test`，测试使用本地模拟网络。
