# 1Panel / OpenResty 部署

在 1Panel 的「网站 → blog.blueke.top → 配置」中，将 `agentic.conf` 放进现有的 `server` 块，可用 `include` 引入。合并冲突的 `location`，保留站点的域名、证书、日志和 `root`。

同步同一次构建的 `dist` 和 `agentic.conf`，在 1Panel 检查站点配置后重载。
