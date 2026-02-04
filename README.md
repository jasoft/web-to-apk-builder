# Web-to-APK Builder

一个简单的 Web 工具，允许用户通过输入网址和应用名称，自动生成并下载 Android APK 安装包。

## 🌟 功能特性

- **Web 界面**：简单直观的操作界面。
- **自动化构建**：后端自动调用 Gradle 进行打包。
- **自定义配置**：支持设置 App 名称、目标网址 (URL) 和应用图标。
- **即时下载**：构建完成后直接提供下载链接。

## 🛠️ 技术栈

- **前端**：HTML5, CSS3, JavaScript (原生)
- **后端**：Node.js, Express, fs-extra
- **构建工具**：Android Gradle Plugin, Gradle Wrapper
- **语言**：Kotlin (Android 模板)

## 🚀 快速开始

### 前提条件
- 安装 **Node.js** (v14+)
- 安装 **Java JDK 17** (或配置好 Android Studio 环境)
- 确保网络能连接到 Maven/Google 仓库

### 安装与运行

1. 克隆项目：
   ```bash
   git clone https://github.com/YOUR_USERNAME/web-to-apk-builder.git
   cd web-to-apk-builder
   ```

2. 安装依赖：
   ```bash
   cd server
   npm install
   ```

3. 启动服务：
   ```bash
   node index.js
   ```

4. 访问工具：
   打开浏览器访问 [http://localhost:3000](http://localhost:3000)

## 📂 项目结构

```text
├── server/
│   ├── public/             # 前端静态页面
│   ├── android-template/   # Android 项目模板 (Kotlin)
│   ├── index.js           # 后端核心逻辑
│   └── builds/            # 临时构建目录 (自动忽略)
└── WebViewApp/            # 原始 Android 项目原型
```

## 📝 注意事项

- 第一次构建可能需要较长时间下载 Gradle 和 Android SDK 依赖。
- 本地开发时，请确保 `server/android-template/local.properties` (如果存在) 指向正确的 SDK 路径，或者让 Gradle 自动检测。

## 📄 开源协议

MIT License
