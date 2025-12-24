const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mqtt = require('mqtt');
const DatabaseManager = require('./db');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const port = process.env.PORT || 3000;
const url = process.env.MQTT_URL || 'mqtt://localhost:1883';
// 支持多个主题
const topics = [
  'iot/sensor/temperature',
  'iot/sensor/light',
  'iot/sensor/smoke',
  'iot/sensor/motion',
  'iot/actuator/door',
  'iot/actuator/switch'
];

// 初始化数据库
const db = new DatabaseManager();

// 提供静态文件
app.use(express.static('public'));

// 添加API端点以获取历史数据
app.get('/api/data', (req, res) => {
  const limit = req.query.limit || 50;
  
  db.getLatestData(limit)
    .then(rows => {
      res.json(rows);
    })
    .catch(err => {
      res.status(500).json({ error: err.message });
    });
});

// 添加API端点以按设备类型获取数据
app.get('/api/data/:deviceType', (req, res) => {
  const deviceType = req.params.deviceType;
  const limit = req.query.limit || 50;
  
  db.getLatestByDeviceType(deviceType, limit)
    .then(rows => {
      res.json(rows);
    })
    .catch(err => {
      res.status(500).json({ error: err.message });
    });
});

// MQTT客户端
const client = mqtt.connect(url, {
  username: process.env.MQTT_USERNAME || undefined,
  password: process.env.MQTT_PASSWORD || undefined,
  reconnectPeriod: 1000,
});

client.on('connect', () => {
  console.log('[WEB] Connected to MQTT:', url);
  // 订阅所有主题
  topics.forEach(topic => {
    client.subscribe(topic, { qos: 0 }, (err) => {
      if (err) {
        console.error('[WEB] Subscribe error:', err);
      } else {
        console.log('[WEB] Subscribed to:', topic);
      }
    });
  });
});

client.on('message', (t, payload) => {
  try {
    const data = JSON.parse(payload.toString());
    
    // 根据主题确定设备类型
    let deviceType = 'unknown';
    if (t.includes('temperature')) deviceType = 'temperature';
    else if (t.includes('light')) deviceType = 'light';
    else if (t.includes('smoke')) deviceType = 'smoke';
    else if (t.includes('motion')) deviceType = 'motion';
    else if (t.includes('door')) deviceType = 'door';
    else if (t.includes('switch')) deviceType = 'switch';
    
    data.deviceType = deviceType;
    
    // 将数据插入数据库
    db.insertSensorData(data);
    
    // 通过WebSocket发送给所有连接的客户端
    io.emit('data', data);
    
    // 根据设备类型发送特定事件
    io.emit(`data_${deviceType}`, data);
  } catch (e) {
    console.error('Error parsing MQTT message:', e);
  }
});

client.on('error', (err) => {
  console.error('[WEB] MQTT Error:', err.message);
});

// 处理WebSocket连接
io.on('connection', (socket) => {
  console.log('A user connected');
  
  // 发送所有历史数据给新连接的客户端
  db.getLatestData(20)
    .then(rows => {
      socket.emit('historical_data', rows);
    })
    .catch(err => {
      console.error('Error sending historical data:', err);
    });
  
  socket.on('disconnect', () => {
    console.log('A user disconnected');
  });
  
  // 处理执行器控制命令
  socket.on('control_command', (command) => {
    console.log('Control command received:', command);
    // 将控制命令发布到MQTT主题
    client.publish(command.topic, JSON.stringify(command.payload));
  });
});

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

// 优雅关闭
process.on('SIGINT', () => {
  console.log('[WEB] Closing database connection...');
  db.close();
  process.exit(0);
});