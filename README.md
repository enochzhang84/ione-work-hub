# Workspace Hub

ioneApps Toolbox — SaaS 第一阶段开发

请创建一个完整的在线工具箱 SaaS 系统。

一、品牌

产品名称：

ioneApps Toolbox

品牌口号：

Your tools. Your data. One workspace.

产品定位：

这是一个把在线工具、用户个人资料、模板、项目数据和 AI 助手集中到同一个工作空间的 SaaS 平台。

整体设计风格参考：

Apple + Notion + Raycast

不要做成传统后台管理系统，也不要做成普通在线工具导航网站。

整体体验应该：

极简

高级

干净

大量留白

精细圆角

轻微玻璃质感

柔和阴影

现代字体

流畅微动画

信息层级明确

桌面端优先

同时支持手机和平板

二、整体页面架构

第一版只建立三个核心页面体系：

登录 / 注册页面

Toolbox 用户功能页面

Admin 管理后台

路由建议：

/login
/register

/app
/app/tools
/app/favorites
/app/data
/app/templates
/app/ai
/app/recent
/app/settings

/admin


用户未登录时不能进入 /app。

普通用户不能进入 /admin。

管理员登录以后才可以访问后台。

三、登录页面

登录页面采用 Apple 风格极简设计。

页面中央显示：

ioneApps Toolbox

下面显示：

Your tools. Your data. One workspace.

登录卡片包含：

Email

Password

Sign In

Continue with Google

Forgot Password

Create Account

页面不要出现复杂介绍。

登录成功以后直接进入：

/app

四、Toolbox 主页面

这是整个产品最重要的页面。

采用：

固定左侧导航 + 顶部全局搜索 + 中央工作区

左侧导航

顶部：

ioneApps Toolbox

主要菜单：

Home

All Tools

Favorites

My Data

Templates

AI Assistant

Recent

下面增加工具分类：

IT & Network

Business

Finance

Construction

Text & Data

Developer

Images

Daily Tools

左下角：

Settings

Account

导航栏支持折叠。

折叠以后只显示图标。

五、顶部全局搜索

Toolbox 页面顶部放置一个非常醒目的全局搜索框。

占中央内容区较大宽度。

Placeholder：

Search tools, data, projects, or ask AI...

中文模式：

搜索工具、资料、项目，或者直接问 AI…

搜索范围以后包括：

工具

用户资料

项目

模板

收藏

历史记录

AI

第一版先完成 UI 和基础工具搜索。

六、Command Bar

必须加入类似 Raycast 的 Command Bar。

快捷键：

Mac：

⌘ + K

Windows：

Ctrl + K

触发以后中央弹出搜索窗口。

用户可以快速搜索：

工具

页面

收藏

最近使用

例如输入：

QR


显示：

QR Code Generator

输入：

JSON


显示：

JSON Formatter

以后这里会接入用户数据和 AI。

七、Home Dashboard

登录进入 /app 后显示 Dashboard。

顶部：

Good morning / afternoon / evening


下面显示用户名。

然后显示全局搜索框。

下面采用模块化卡片布局。

Recently Used

显示最近使用工具。

Favorites

显示收藏工具。

Popular Tools

显示常用工具。

My Workspace

显示：

Projects

Devices

Servers

Domains

Contacts

第一版这些可以先建立入口和空状态。

八、工具卡片设计

工具使用统一 Card UI。

每个卡片包含：

Icon

Tool Name

简短描述

Favorite 星标

Free / Pro 标签（如果需要）

例如：

Unit Converter
Convert common units instantly


卡片 hover：

轻微上浮。

阴影稍微增强。

不要使用夸张动画。

九、第一版基础工具

第一版先制作以下工具。

1. Unit Converter

单位换算。

支持：

Length

Area

Weight

Temperature

Volume

2. Percentage Calculator

支持：

百分比

增长率

折扣

利润率

3. QR Code Generator

输入：

URL

Text

Phone

Email

生成二维码。

支持下载 PNG。

4. Password Generator

选项：

密码长度

大写字母

小写字母

数字

特殊字符

支持复制。

5. JSON Formatter

支持：

Format

Minify

Validate

Copy

6. Base64 Tool

支持：

Encode

Decode

7. Text Tools

支持：

Word Count

Character Count

Uppercase

Lowercase

Remove Extra Spaces

8. Timestamp Converter

支持：

Unix Timestamp

与正常日期时间互转。

9. IP / Network Calculator

第一版支持：

IP

CIDR

Subnet Mask

Network Address

Broadcast Address

10. Profit Calculator

输入：

Cost

Selling Price

自动计算：

Profit

Margin %

Markup %

十、工具打开方式

点击工具卡片以后：

左侧导航保持不变。

中央工作区切换到对应工具。

不要每个工具打开完全不同风格的新页面。

统一使用：

Tool Name
Description

工具操作区域


顶部增加：

Favorite

Recent

Back

十一、Favorites

用户可以点击星标收藏工具。

收藏以后自动出现在：

Favorites

以及首页 Favorite 区域。

十二、Recent

记录最近打开的工具。

Recent 页面显示：

工具名称

最后使用时间

按照最近时间排序。

十三、My Data

建立：

My Data

第一版先做数据结构和 UI。

分类：

Projects

Devices

Servers

Domains

Contacts

Notes

采用类似 Apple Contacts + Notion Database 的设计。

不要使用传统密集表格作为主要 UI。

优先采用：

左侧列表 + 右侧详情

或者：

卡片列表 + 弹出详情。

十四、Templates

建立模板中心。

第一版分类：

AI Prompts

Email

Business

IT

Development

Quotes

用户以后可以：

收藏模板

复制模板

创建自己的模板

第一版先完成基础页面框架。

十五、AI Assistant

建立 AI Assistant 页面框架。

第一版暂时可以使用 UI 占位。

页面风格类似现代 AI Chat。

未来 AI 可以调用：

Toolbox Tools

My Data

Templates

Projects

页面文字：

Ask anything about your tools, data or workspace.

十六、Admin 后台

建立独立管理员后台。

路径：

/admin

普通用户禁止访问。

后台左侧导航：

Dashboard

Users

Tools

Categories

Templates

AI

Plans

Subscriptions

Usage

Announcements

System Settings

Logs

十七、后台 Dashboard

显示：

Total Users

Active Users

Total Tools

Tool Usage

New Users

AI Usage

第一版没有真实统计数据时允许显示 0 或真实数据库统计。

不要填虚假演示数据。

十八、Tools 管理器

这是后台第一阶段最重要功能。

管理员可以：

Add Tool

Edit Tool

Delete Tool

Enable / Disable Tool

Sort Tool

Change Category

工具字段包括：

Name

Slug

Icon

Description

Category

Tool Type

Route

Free / Pro

Enabled

Sort Order


以后新增工具时，不需要修改 Toolbox 首页布局。

前台工具列表从数据库读取。

十九、Categories 管理

管理员可以：

创建分类

修改分类

删除分类

排序

Enable / Disable

字段：

Category Name

Icon

Description

Sort Order

Enabled


二十、数据库结构

使用 Supabase。

至少建立以下表：

profiles

tools

tool_categories

favorites

recent_tools

user_data

projects

templates

user_templates

ai_history


profiles 包含：

id

email

display_name

avatar_url

role

plan

created_at


role：

user
admin


plan：

free
pro
business


二十一、安全规则

必须开启 Supabase RLS。

普通用户：

只能读取和修改自己的：

favorites

recent_tools

user_data

projects

templates

管理员才能管理：

tools

tool_categories

users

plans

system settings

不要通过前端隐藏按钮代替真正权限控制。

必须从数据库层限制权限。

二十二、UI 规范

圆角：

建议：

12px–20px


卡片不要使用厚重边框。

使用非常浅的边框：

#E5E5EA


整体背景：

白色 / 浅灰。

卡片白色。

Sidebar 稍微偏灰。

支持：

Light Mode

Dark Mode

所有页面保持同一套 Design System。

二十三、响应式设计

桌面端优先。

重点优化：

1920 × 1080
2560 × 1440
3440 × 1440


特别确保：

3440 × 1440 超宽屏

浏览器：

100% Zoom

正常显示。

不要让中央内容无限拉宽。

建议中央内容最大宽度：

1500px–1700px


超宽屏保持适当留白。

二十四、空状态

没有收藏时：

不要显示空白页面。

显示：

No favorites yet

下面：

Star the tools you use most and they’ll appear here.

My Data 没数据时：

显示：

Your workspace is empty

以及：

Create your first item

二十五、第一阶段重点

现在不要开发：

支付系统

Stripe

Marketplace

团队协作

复杂 AI Agent

第三方 API 市场

企业权限系统

第一阶段只重点完成：

Login

Toolbox Dashboard

10 个基础工具

Favorites

Recent

My Data 基础框架

Templates 基础框架

AI Assistant 页面框架

Admin

Tools Manager

Categories Manager

Supabase 数据结构和权限

最终目标：

这不是普通的在线工具网站。

它应该看起来像一个：

Personal Digital Workspace

用户进入 ioneApps Toolbox 后，可以快速找到工具、保存自己的数据、管理自己的工作资料，并最终通过 AI 操作整个工作空间。

品牌核心始终保持：

ioneApps Toolbox

Your tools. Your data. One workspace.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://ione-work-hub.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/28ce92ca-363d-4772-8d83-1057e035fa4a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
