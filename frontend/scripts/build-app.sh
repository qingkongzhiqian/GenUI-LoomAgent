#!/bin/bash

# 构建 iOS/Android App 的脚本
# 使用环境变量控制静态导出模式

set -e

echo "🚀 开始构建 iOS App..."
echo ""

# 检查后端地址配置
BACKEND_FILE="src/lib/api-client.ts"
if [ -f "$BACKEND_FILE" ]; then
  BACKEND_URL=$(grep 'const BACKEND_URL' "$BACKEND_FILE" | sed 's/.*"\(.*\)".*/\1/')
  echo "📡 后端地址: $BACKEND_URL"
  echo "⚠️  请确保 iOS 设备可以访问此地址！"
  echo ""
fi

# 备份 API 路由（静态导出不支持）
API_DIR="src/app/api"
BACKUP_DIR=".api-backup"

if [ -d "$API_DIR" ]; then
  echo "📦 备份 API 路由..."
  mkdir -p "$BACKUP_DIR"
  cp -r "$API_DIR" "$BACKUP_DIR/"
  rm -rf "$API_DIR"
fi

# 临时修改首页链接（添加 index.html 后缀）
PAGE_FILE="src/app/page.tsx"
if [ -f "$PAGE_FILE" ]; then
  echo "📝 修改首页链接为静态路径..."
  cp "$PAGE_FILE" "$PAGE_FILE.bak"
  sed 's|href="/chat"|href="/chat/index.html"|g' "$PAGE_FILE.bak" > "$PAGE_FILE"
fi

# 使用静态导出模式构建
echo "🔨 构建 Next.js 静态文件..."
STATIC_EXPORT=true npm run build

# 恢复 API 路由
if [ -d "$BACKUP_DIR/api" ]; then
  echo "📦 恢复 API 路由..."
  mv "$BACKUP_DIR/api" "$API_DIR"
  rm -rf "$BACKUP_DIR"
fi

# 恢复首页链接
if [ -f "$PAGE_FILE.bak" ]; then
  echo "📝 恢复首页链接..."
  mv "$PAGE_FILE.bak" "$PAGE_FILE"
fi

echo ""
echo "✅ 构建完成！输出目录: out/"
echo ""

# 同步到 iOS 项目
echo "📱 同步到 iOS 项目..."
npx cap sync ios

echo ""
echo "============================================"
echo "✅ iOS App 构建完成！"
echo "============================================"
echo ""
echo "下一步操作："
echo ""
echo "1. 打开 Xcode 项目："
echo "   npx cap open ios"
echo ""
echo "2. 在 Xcode 中："
echo "   - 选择你的开发团队 (Signing & Capabilities)"
echo "   - 选择目标设备或模拟器"
echo "   - 点击 ▶️ 运行"
echo ""
echo "3. 发布到 App Store："
echo "   - Product → Archive"
echo "   - 上传到 App Store Connect"
echo ""
echo "⚠️  注意事项："
echo "   - 确保后端服务 ($BACKEND_URL) 可从外网访问"
echo "   - iOS App 需要 HTTPS 或配置 ATS 例外"
echo "============================================"
