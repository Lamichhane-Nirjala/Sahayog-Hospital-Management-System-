import { Rating } from '../models/index.js'

export const createRating = async (req, res, next) => {
  try {
    const { userName, rating, comment } = req.body
    const userId = req.user.id

    // Validate required fields
    if (!userName || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'User name, rating, and comment are required'
      })
    }

    // Validate rating value
    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      })
    }

    // Create rating with form data
    const newRating = await Rating.create({
      userId,
      userName,
      rating: parseInt(rating, 10),
      comment,
      status: 'pending'
    })

    res.status(201).json({
      success: true,
      message: 'Rating submitted successfully. Waiting for admin approval.',
      data: newRating
    })
  } catch (error) {
    next(error)
  }
}

export const getDoctorRatings = async (req, res, next) => {
  try {
    // This endpoint is no longer supported as ratings are not tied to specific doctors
    res.status(400).json({
      success: false,
      message: 'Doctor ratings endpoint is deprecated. Use /ratings endpoint instead.'
    })
  } catch (error) {
    next(error)
  }
}

export const getUserRatings = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { limit = 10, offset = 0 } = req.query

    const ratings = await Rating.findAndCountAll({
      where: { userId },
      include: [
        { model: Doctor, as: 'doctor' },
        { model: Appointment, as: 'appointment' }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: ratings.rows,
      pagination: {
        total: ratings.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(ratings.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const updateRating = async (req, res, next) => {
  try {
    const { rating, review } = req.body
    const ratingRecord = await Rating.findByPk(req.params.id)

    if (!ratingRecord) {
      return res.status(404).json({
        success: false,
        message: 'Rating not found'
      })
    }

    if (ratingRecord.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own ratings'
      })
    }

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      })
    }

    await ratingRecord.update({
      rating: rating || ratingRecord.rating,
      review: review || ratingRecord.review
    })

    res.json({
      success: true,
      message: 'Rating updated successfully',
      data: ratingRecord
    })
  } catch (error) {
    next(error)
  }
}

export const deleteRating = async (req, res, next) => {
  try {
    const rating = await Rating.findByPk(req.params.id)

    if (!rating) {
      return res.status(404).json({
        success: false,
        message: 'Rating not found'
      })
    }

    if (rating.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own ratings'
      })
    }

    await rating.destroy()

    res.json({
      success: true,
      message: 'Rating deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}
