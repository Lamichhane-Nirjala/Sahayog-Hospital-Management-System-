import { Transaction, User } from '../models/index.js'
import { createUserActivityNotification } from '../utils/notificationHelper.js'

export const createTransaction = async (req, res, next) => {
  try {
    const { amount, paymentMethod, transactionType, referenceId, description } = req.body
    const userId = req.user.id

    if (!amount || !paymentMethod || !transactionType) {
      return res.status(400).json({
        success: false,
        message: 'Amount, payment method, and transaction type are required'
      })
    }

    const transaction = await Transaction.create({
      userId,
      amount,
      paymentMethod,
      transactionType,
      referenceId,
      description,
      status: 'pending',
      transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    })

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: transaction
    })
  } catch (error) {
    next(error)
  }
}

export const getUserTransactions = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { status, limit = 10, offset = 0 } = req.query

    const whereClause = { userId }
    if (status) whereClause.status = status

    const transactions = await Transaction.findAndCountAll({
      where: whereClause,
      include: [{ model: User, as: 'user' }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: transactions.rows,
      pagination: {
        total: transactions.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(transactions.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const getAllTransactions = async (req, res, next) => {
  try {
    const { userId, status, transactionType, limit = 10, offset = 0 } = req.query

    const whereClause = {}
    if (userId) whereClause.userId = userId
    if (status) whereClause.status = status
    if (transactionType) whereClause.transactionType = transactionType

    const transactions = await Transaction.findAndCountAll({
      where: whereClause,
      include: [{ model: User, as: 'user' }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: transactions.rows,
      pagination: {
        total: transactions.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(transactions.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findByPk(req.params.id, {
      include: [{ model: User, as: 'user' }]
    })

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      })
    }

    res.json({
      success: true,
      data: transaction
    })
  } catch (error) {
    next(error)
  }
}

export const updateTransactionStatus = async (req, res, next) => {
  try {
    const { status } = req.body
    const transaction = await Transaction.findByPk(req.params.id)

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      })
    }

    await transaction.update({ status })

    if (status === 'completed') {
      const user = await User.findByPk(transaction.userId)

      // Create user activity notification for admin
      await createUserActivityNotification(transaction.userId, 'payment_completed', {
        userName: `${user.firstName} ${user.lastName}`,
        amount: transaction.amount
      })
    }

    res.json({
      success: true,
      message: 'Transaction status updated successfully',
      data: transaction
    })
  } catch (error) {
    next(error)
  }
}

export const getTransactionStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query

    const whereClause = { status: 'completed' }
    if (startDate && endDate) {
      whereClause.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      }
    }

    const transactions = await Transaction.findAll({
      where: whereClause
    })

    const stats = {
      totalTransactions: transactions.length,
      totalAmount: transactions.reduce((sum, t) => sum + parseFloat(t.amount), 0),
      byType: {},
      byPaymentMethod: {}
    }

    transactions.forEach(t => {
      // By type
      if (!stats.byType[t.transactionType]) {
        stats.byType[t.transactionType] = { count: 0, amount: 0 }
      }
      stats.byType[t.transactionType].count++
      stats.byType[t.transactionType].amount += parseFloat(t.amount)

      // By payment method
      if (!stats.byPaymentMethod[t.paymentMethod]) {
        stats.byPaymentMethod[t.paymentMethod] = { count: 0, amount: 0 }
      }
      stats.byPaymentMethod[t.paymentMethod].count++
      stats.byPaymentMethod[t.paymentMethod].amount += parseFloat(t.amount)
    })

    res.json({
      success: true,
      data: stats
    })
  } catch (error) {
    next(error)
  }
}
