# 加班计算器 · dsh-overtime-calculator

一个用于 DeepSeek Harness（DSH）的加班费估算插件。它把计算器放在左侧栏，也可以让智能体调用 `calculate_overtime`。计算口径参考已经上线的「加班计」小程序：

> 加班费 = 时长（小时）× 基础时薪 × 加班倍率

## 安装

在已安装 DSH CLI 的环境运行，直接从 GitHub Release 安装预构建包：

```sh
dsh plugin add https://github.com/imoowi/dsh-overtime-calculator/releases/download/v1.0.0/dsh-overtime-calculator-1.0.0.tgz
```

也可以在 DSH 的插件管理器中填写同一个 `.tgz` 地址。插件要求 DSH `0.3.x`（对应 `engines.dsh: ^0.3.0-rc.4`）。

这个版本也准备了 npm 包名 `dsh-overtime-calculator`；npm 发布后，也可以直接运行 `dsh plugin add dsh-overtime-calculator`。

## 怎么用

- 在左侧栏的主导航区点击 **加班计算器** 入口（与插件、定时任务入口并列；折叠后只显示计算器图标）。
- 选择加班类型，按 **时间段**（`HH:mm`）或 **时长（小时）** 输入；填写基础时薪后，结果会实时更新。
- 结束时间早于开始时间时自动按跨天计算，和小程序的添加页一致。
- 默认倍率：工作日延时 1.5、周末加班 2、法定节假日 3、通宵 2.5；选中类型后仍可以直接改倍率。
- 右侧结果栏中紧接在结果卡下方、与结果卡等宽展示「灰灰加班计」的微信小程序码，下方是 **移动加班计** 提示和微信扫码引导。
- 也可以直接对智能体说「按基础时薪 50 算一下 18:30 到 21:00 的工作日加班」，智能体会调用 `calculate_overtime` 工具。

## 计算口径

- 公式是 **时长（小时）× 基础时薪 × 加班倍率**，结果四舍五入到分。
- 默认倍率：工作日延时 1.5、周末加班 2、法定节假日 3、通宵 2.5。
- 时间段只接受 24 小时制 `HH:mm`；结束时间早于开始时间按跨天处理。
- 基础时薪由用户填写，不预设、不猜测。

## 边界

- 这是估算器：不登录、不联网，不读取也不写入小程序的真实加班记录。
- 输入只保存在当前页面的内存中，不会写入存储；刷新或重启后清空。
- 结果仅供估算，实际薪资以公司的核算为准。

## 开发与验证

项目没有运行时依赖，直接复制目录即可开发。

```sh
npm test
```

DSH 环境内的工具 Schema 冒烟测试：

```sh
ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" node test/tool-schema-check.mjs
```

文件说明：

- `core.js`：与小程序一致的时薪、时长、倍率计算规则，供 Host 工具复用。
- `index.js`：注册 `calculate_overtime` Host 工具。
- `client.js`：侧栏入口、计算器页面与移动加班计二维码。
- `icon.svg`：插件图标（插件管理器使用）。
- `assets/wechat-qr-28a3dc2d8e08.jpg`：「灰灰加班计」微信小程序码。
- `locale/`：中英文插件元数据。

## English

An overtime-pay estimator for DeepSeek Harness. Open **Overtime calculator** from the left sidebar, enter a `HH:mm` time range or a duration, your base hourly wage, and an overtime type; the estimate updates live. It also registers the agent-facing `calculate_overtime` tool and shows the 灰灰加班计 WeChat mini-program code in the right column.

```sh
dsh plugin add https://github.com/imoowi/dsh-overtime-calculator/releases/download/v1.0.0/dsh-overtime-calculator-1.0.0.tgz
```

The npm name is `dsh-overtime-calculator` for when the registry publication is available. Requires DSH 0.3.x. It is an estimate only: it does not read or write overtime records, does not persist calculator inputs, and result amounts should be checked against your employer's payroll rules.

## License

MIT
