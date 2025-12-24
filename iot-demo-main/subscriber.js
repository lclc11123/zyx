require('dotenv').config();
const mqtt = require('mqtt');

const url = process.env.MQTT_URL || 'mqtt://localhost:1883';

const client = mqtt.connect(url, {
  username: process.env.MQTT_USERNAME || undefined,
  password: process.env.MQTT_PASSWORD || undefined,
  reconnectPeriod: 1000, // 断线重连
});

// 订阅的主题
const topics = [
  'iot/sensor/temperature',
  'iot/sensor/light', 
  'iot/sensor/smoke',
  'iot/sensor/motion',
  'iot/sensor/door',
  'iot/control/door',
  'iot/control/switch',
  'iot/control/light'
];

client.on('connect', () => {
  console.log('[SUB] Connected:', url);
  
  // 订阅所有主题
  topics.forEach(topic => {
    client.subscribe(topic, { qos: 0 }, (err) => {
      if (err) {
        console.error('[SUB] Subscribe error:', err);
      } else {
        console.log('[SUB] Subscribed to:', topic);
      }
    });
  });
});

client.on('message', (topic, payload) => {
  try {
    console.log(`[SUB] ${topic} => ${payload.toString()}`);
    
    // 处理控制命令
    if (topic.includes('control')) {
      const command = JSON.parse(payload.toString());
      console.log(`[SUB] Processing command for device: ${command.deviceId}, action: ${command.action}`);
      
      // 模拟执行命令并发送响应
      setTimeout(() => {
        const response = {
          deviceId: command.deviceId,
          ts: Date.now(),
          status: 'success',
          action: command.action,
          result: `Command ${command.action} executed successfully`
        };
        
        // 发送响应到特定主题
        const responseTopic = topic + '/response';
        client.publish(responseTopic, JSON.stringify(response), { qos: 0 });
        console.log(`[SUB] Response sent to: ${responseTopic}`);
      }, 1000);
    }
  } catch (e) {
    console.error('Error processing message:', e);
  }
});

client.on('error', (err) => {
  console.error('[SUB] Error:', err.message);
});