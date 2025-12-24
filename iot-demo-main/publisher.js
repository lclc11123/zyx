require('dotenv').config();
const mqtt = require('mqtt');

const url = process.env.MQTT_URL || 'mqtt://localhost:1883';

const client = mqtt.connect(url, {
  username: process.env.MQTT_USERNAME || undefined,
  password: process.env.MQTT_PASSWORD || undefined,
});

client.on('connect', () => {
  console.log('[PUB] Connected:', url);

  // 订阅控制命令主题
  client.subscribe('iot/control/+');

  // 模拟各种传感器数据
  // 温湿度传感器
  setInterval(() => {
    const data = {
      deviceId: 'temp-humidity-001',
      ts: Date.now(),
      temperature: (20 + Math.random() * 15).toFixed(2),  // 20-35度
      humidity: (30 + Math.random() * 40).toFixed(2),     // 30-70%
    };
    const payload = JSON.stringify(data);
    client.publish('iot/sensor/temperature', payload, { qos: 0 }, (err) => {
      if (err) {
        console.error('[PUB] Publish error:', err.message);
      } else {
        console.log('[PUB] Temperature/Humidity =>', payload);
      }
    });
  }, 3000);

  // 光照传感器
  setInterval(() => {
    const data = {
      deviceId: 'light-sensor-001',
      ts: Date.now(),
      light: (100 + Math.random() * 900).toFixed(2),  // 100-1000 lux
    };
    const payload = JSON.stringify(data);
    client.publish('iot/sensor/light', payload, { qos: 0 }, (err) => {
      if (err) {
        console.error('[PUB] Publish error:', err.message);
      } else {
        console.log('[PUB] Light =>', payload);
      }
    });
  }, 4000);

  // 烟雾传感器
  setInterval(() => {
    const data = {
      deviceId: 'smoke-sensor-001',
      ts: Date.now(),
      smoke: (Math.random() * 100).toFixed(2),  // 0-100
    };
    const payload = JSON.stringify(data);
    client.publish('iot/sensor/smoke', payload, { qos: 0 }, (err) => {
      if (err) {
        console.error('[PUB] Publish error:', err.message);
      } else {
        console.log('[PUB] Smoke =>', payload);
      }
    });
  }, 5000);

  // 人体感应传感器
  setInterval(() => {
    const data = {
      deviceId: 'motion-sensor-001',
      ts: Date.now(),
      motion: Math.random() > 0.7 ? 1 : 0,  // 随机触发
    };
    const payload = JSON.stringify(data);
    client.publish('iot/sensor/motion', payload, { qos: 0 }, (err) => {
      if (err) {
        console.error('[PUB] Publish error:', err.message);
      } else {
        console.log('[PUB] Motion =>', payload);
      }
    });
  }, 6000);

  // 门磁传感器
  setInterval(() => {
    const data = {
      deviceId: 'door-sensor-001',
      ts: Date.now(),
      doorStatus: Math.random() > 0.8 ? 1 : 0,  // 随机开关
    };
    const payload = JSON.stringify(data);
    client.publish('iot/sensor/door', payload, { qos: 0 }, (err) => {
      if (err) {
        console.error('[PUB] Publish error:', err.message);
      } else {
        console.log('[PUB] Door =>', payload);
      }
    });
  }, 8000);
});

// 模拟执行器响应
client.on('message', (topic, payload) => {
  if (topic.includes('control')) {
    console.log(`[PUB] Control received: ${topic} => ${payload.toString()}`);
    try {
      const command = JSON.parse(payload.toString());
      // 模拟执行器响应
      setTimeout(() => {
        const response = {
          deviceId: command.deviceId,
          ts: Date.now(),
          status: 'ok',
          action: command.action
        };
        client.publish(`${topic}/response`, JSON.stringify(response));
      }, 1000);
    } catch (e) {
      console.error('Error parsing control command:', e);
    }
  }
});

client.on('error', (err) => console.error('[PUB] Error:', err.message));