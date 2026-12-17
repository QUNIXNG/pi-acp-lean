# pi-acp-lean

Coordinate ACP compaction with confirmed PiDeck request-size recovery.

仅对 PiDeck 内置 runRecovery 确认换模后的同会话、同模型手动压缩放行一次，限 10 秒。依赖 PiDeck 内置文件路径与调用栈，升级后请复测；识别失败仍按上游策略处理。

基于 [billion-context-pi-lean 0.5.2](https://github.com/kunkun9527/billion-context-pi-lean)，固定依赖版本。适用于 PiDeck；普通 Pi 没有桌面恢复流程，使用上游压缩策略。

## 安装与更新

验证环境：Windows、Pi 1.10.0、Node.js 26。先停用同功能的原版入口或本地 Lean 入口，避免重复注册。使用 Git 安装，依赖由 Pi 在仓库目录内安装。

```sh
pi install git:github.com/QUNIXNG/pi-acp-lean
# 以后更新这个仓库
pi update --extension git:github.com/QUNIXNG/pi-acp-lean
```

重新打开会话。要回退，运行 `pi remove git:github.com/QUNIXNG/pi-acp-lean` 并重新启用原入口。

## 本地核验

在克隆目录设置 `PI_HOST` 为已安装的 `@earendil-works/pi-coding-agent` 包根目录，执行：

```sh
npm ci --ignore-scripts --legacy-peer-deps
npm run check
```
