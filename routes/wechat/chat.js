const express = require('express');
const router = express.Router();
const { Chat, Car } = require('../../models');
const { Op } = require('sequelize');
const { authMiddleware } = require('../middleware/auth');
const { successResponse, errorResponse, generateSessionId, generateSystemReply } = require('../../utils/helper');

// 获取会话列表
router.get('/sessions', authMiddleware, async (req, res) => {
  try {
    // 获取用户的所有会话，按最新消息时间排序
    const sessions = await Chat.findAll({
      attributes: [
        'session_id',
        'car_id',
        [
          Chat.sequelize.fn('MAX', Chat.sequelize.col('created_at')),
          'updated_at'
        ],
        [
          Chat.sequelize.fn('MAX', Chat.sequelize.col('message')),
          'last_message'
        ],
        [
          Chat.sequelize.fn('SUM', Chat.sequelize.literal('CASE WHEN is_user = 0 AND is_read = false THEN 1 ELSE 0 END')),
          'unread_count'
        ],
        [
          Chat.sequelize.fn('MIN', Chat.sequelize.col('created_at')),
          'created_at'
        ]
      ],
      where: { user_id: req.userId },
      group: ['session_id', 'car_id'],
      order: [[Chat.sequelize.fn('MAX', Chat.sequelize.col('created_at')), 'DESC']]
    });

    // 获取关联的车辆信息
    const carIds = sessions.map(session => session.car_id);
    const cars = await Car.findAll({
      where: { id: carIds },
      attributes: ['id', 'name', 'cover_image']
    });

    const carMap = cars.reduce((acc, car) => {
      acc[car.id] = car;
      return acc;
    }, {});

    // 格式化会话列表数据
    const formattedSessions = sessions.map(session => {
      const car = carMap[session.car_id] || {};
      return {
        id: session.session_id,
        user_id: req.userId,
        car_id: session.car_id,
        car_name: car.name || '未知车辆',
        car_image: car.cover_image,
        last_message: session.last_message,
        unread_count: parseInt(session.unread_count) || 0,
        created_at: session.created_at,
        updated_at: session.updated_at
      };
    });

    return successResponse(res, formattedSessions);
  } catch (error) {
    console.error('获取会话列表失败:', error);
    return errorResponse(res, '获取会话列表失败', 500);
  }
});

// 获取聊天记录
router.get('/messages/:session_id', authMiddleware, async (req, res) => {
  try {
    const { session_id } = req.params;
    const { page = 1, page_size = 50 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(page_size);

    // 验证会话是否存在
    const sessionExists = await Chat.findOne({
      where: { session_id, user_id: req.userId },
      attributes: ['car_id']
    });

    if (!sessionExists) {
      return errorResponse(res, '会话不存在', 404);
    }

    // 获取聊天记录总数
    const total = await Chat.count({
      where: { session_id, user_id: req.userId }
    });

    // 获取聊天记录（从最新到最旧）
    const messages = await Chat.findAll({
      where: { session_id, user_id: req.userId },
      order: [['created_at', 'DESC']],
      limit: parseInt(page_size),
      offset: offset
    });

    // 标记系统消息为已读
    await Chat.update(
      { is_read: true },
      {
        where: {
          session_id,
          user_id: req.userId,
          is_user: 0,
          is_read: false
        }
      }
    );

    // 格式化消息数据并反转顺序（最早的消息在前）
    const formattedMessages = messages
      .map(msg => ({
        id: msg.id,
        user_id: msg.user_id,
        session_id: msg.session_id,
        message: msg.message,
        is_user: msg.is_user,
        created_at: msg.created_at
      }))
      .reverse();

    return successResponse(res, {
      messages: formattedMessages,
      total,
      page: parseInt(page),
      page_size: parseInt(page_size)
    });
  } catch (error) {
    console.error('获取聊天记录失败:', error);
    return errorResponse(res, '获取聊天记录失败', 500);
  }
});

// 发送消息
router.post('/messages', authMiddleware, async (req, res) => {
  try {
    const { session_id, car_id, message } = req.body;

    if (!message) {
      return errorResponse(res, '消息内容不能为空', 400);
    }

    let session = null;
    let sessionId = session_id;

    // 如果没有会话ID但提供了车辆ID，创建新会话
    if (!session_id && car_id) {
      // 检查车辆是否存在
      const car = await Car.findByPk(car_id, {
        attributes: ['id', 'name']
      });

      if (!car) {
        return errorResponse(res, '车辆不存在', 404);
      }

      // 检查是否已有该车辆的会话
      const existingSession = await Chat.findOne({
        where: { user_id: req.userId, car_id: car_id },
        attributes: ['session_id']
      });

      if (existingSession) {
        sessionId = existingSession.session_id;
      } else {
        // 创建新会话
        sessionId = generateSessionId();
        
        // 发送欢迎消息
        await Chat.create({
          session_id: sessionId,
          user_id: req.userId,
          car_id: car_id,
          message: `您好！欢迎咨询关于${car.name}的信息，请问有什么可以帮助您的？`,
          is_user: 0,
          is_read: false,
          created_at: new Date()
        });
      }
    } else if (!session_id) {
      return errorResponse(res, '缺少会话ID或车辆ID', 400);
    }

    // 验证会话是否存在且属于该用户
    const sessionCheck = await Chat.findOne({
      where: { session_id: sessionId, user_id: req.userId },
      attributes: ['car_id']
    });

    if (!sessionCheck) {
      return errorResponse(res, '会话不存在', 404);
    }

    // 保存用户消息
    const userMessage = await Chat.create({
      session_id: sessionId,
      user_id: req.userId,
      car_id: sessionCheck.car_id,
      message: message,
      is_user: 1,
      is_read: false,
      created_at: new Date()
    });

    // 生成系统回复
    const replyContent = generateSystemReply(message);
    
    // 异步发送系统回复（不阻塞主响应）
    setTimeout(async () => {
      try {
        await Chat.create({
          session_id: sessionId,
          user_id: req.userId,
          car_id: sessionCheck.car_id,
          message: replyContent,
          is_user: 0,
          is_read: false,
          created_at: new Date()
        });
      } catch (error) {
        console.error('发送系统回复失败:', error);
      }
    }, 500);

    return successResponse(res, {
      id: userMessage.id,
      user_id: userMessage.user_id,
      session_id: userMessage.session_id,
      message: userMessage.message,
      is_user: true,
      created_at: userMessage.created_at
    });
  } catch (error) {
    console.error('发送消息失败:', error);
    return errorResponse(res, '发送消息失败', 500);
  }
});

module.exports = router;