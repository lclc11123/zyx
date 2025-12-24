# 基于MQTT的智能家居系统设计与实现

## 项目概述

本项目是一个基于MQTT协议的智能家居系统，通过多种传感器和执行器实现对家居环境的监控与控制。系统支持温湿度、光照、烟雾、人体感应、门磁和智能开关等设备的监控与控制。

## 功能创新

### 1. 多样化传感器支持
- **温湿度传感器**：监控室内温湿度，提供环境数据
- **光照传感器**：检测环境光照强度，支持自动照明控制
- **烟雾传感器**：检测烟雾浓度，提供火灾预警
- **人体感应传感器**：检测人体活动，用于安防和自动化
- **门磁传感器**：监控门窗开关状态，提供安防功能
- **智能开关**：远程控制家电设备

### 2. 执行器控制
- 智能门锁控制（上锁/开锁）
- 智能开关控制（开启/关闭）
- 自动照明调节

### 3. 智能告警系统
- 烟雾浓度超过阈值时自动告警
- 设备离线状态监控
- 实时状态更新

## 界面创新

### 1. 直观的设备状态面板
- 清晰显示每个设备的在线/离线状态
- 实时数据显示和时间戳
- 颜色编码的状态指示

### 2. 数据可视化图表
- 温度、湿度、光照、烟雾等多维度数据图表
- 实时更新的数据曲线
- 可暂停、清空、刷新的交互功能

### 3. 响应式布局
- 支持不同屏幕尺寸的设备
- 网格布局自适应
- 用户友好的交互界面

## 技术架构

### 后端架构
- **Express.js**：Web服务器框架
- **Socket.io**：实时通信
- **MQTT.js**：MQTT协议客户端
- **SQLite3**：数据持久化存储
- **Node.js**：运行时环境

### 前端架构
- **原生JavaScript**：无框架依赖
- **Chart.js**：数据可视化
- **CSS Grid/Flexbox**：响应式布局

### 通信协议
- **MQTT**：物联网设备通信
- **WebSocket**：实时数据推送
- **HTTP/REST**：API接口

## 文件结构

```
iot-demo-main/
├── server.js          # Web服务器
├── publisher.js       # MQTT模拟发布者
├── subscriber.js      # MQTT订阅者
├── db.js              # 数据库管理
├── query-data.js      # 数据查询
├── package.json       # 项目依赖
├── public/            # 静态文件
│   ├── index.html     # 智能家居控制面板
│   └── visualization.html # 数据可视化页面
└── README.md          # 项目说明
```

## 安装与运行

### 环境要求
- Node.js 14.x 或更高版本
- Mosquitto MQTT Broker (或兼容的MQTT服务器)

### 安装步骤

1. 安装依赖：
```bash
npm install
```

2. 启动Mosquitto MQTT Broker（如果使用本地服务器）

3. 启动Web服务器：
```bash
npm run web
```

4. 在另一个终端启动模拟设备：
```bash
npm run pub
```

5. 访问系统：
   - 控制面板：http://localhost:3000
   - 数据可视化：http://localhost:3000/visualization.html

## MQTT主题设计

- `iot/sensor/temperature` - 温湿度传感器数据
- `iot/sensor/light` - 光照传感器数据
- `iot/sensor/smoke` - 烟雾传感器数据
- `iot/sensor/motion` - 人体感应数据
- `iot/sensor/door` - 门磁传感器数据
- `iot/control/door` - 门锁控制命令
- `iot/control/switch` - 开关控制命令
- `iot/control/light` - 照明控制命令

## 数据库设计

扩展后的数据库表结构支持多种传感器类型：

```sql
CREATE TABLE sensor_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  deviceId TEXT NOT NULL,
  deviceType TEXT NOT NULL,        -- 设备类型
  timestamp INTEGER NOT NULL,
  temperature REAL,                -- 温度
  humidity REAL,                   -- 湿度
  light REAL,                      -- 光照
  smoke REAL,                      -- 烟雾
  motion INTEGER,                  -- 人体感应
  doorStatus INTEGER,              -- 门状态
  switchStatus INTEGER             -- 开关状态
);
```

## 创新点总结

1. **功能扩展**：从单一的温湿度监控扩展到多类型传感器和执行器的综合智能家居系统
2. **界面创新**：采用卡片式布局展示设备状态，提供直观的可视化图表
3. **智能告警**：基于阈值的自动告警系统
4. **实时控制**：通过Web界面远程控制家居设备
5. **数据可视化**：多维度数据图表展示，支持历史数据查看

## 未来扩展方向

1. 用户认证和权限管理
2. 移动端应用开发
3. 语音控制集成
4. AI预测分析
5. 更多类型的传感器支持
6. 云端数据同步