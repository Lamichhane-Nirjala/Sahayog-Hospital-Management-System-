import { Department } from '../models/index.js'

export const getAllDepartments = async (req, res, next) => {
  try {
    const { isActive = true, limit = 10, offset = 0 } = req.query

    const departments = await Department.findAndCountAll({
      where: { isActive },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: departments.rows,
      pagination: {
        total: departments.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(departments.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const getDepartmentById = async (req, res, next) => {
  try {
    const department = await Department.findByPk(req.params.id)

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      })
    }

    res.json({
      success: true,
      data: department
    })
  } catch (error) {
    next(error)
  }
}

export const createDepartment = async (req, res, next) => {
  try {
    const { name, description, image, icon } = req.body

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Department name is required'
      })
    }

    const existingDept = await Department.findOne({ where: { name } })
    if (existingDept) {
      return res.status(400).json({
        success: false,
        message: 'Department already exists'
      })
    }

    const department = await Department.create({
      name,
      description,
      image,
      icon
    })

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: department
    })
  } catch (error) {
    next(error)
  }
}

export const updateDepartment = async (req, res, next) => {
  try {
    const department = await Department.findByPk(req.params.id)

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      })
    }

    const { name, description, image, icon, isActive } = req.body

    await department.update({
      name: name || department.name,
      description: description || department.description,
      image: image || department.image,
      icon: icon || department.icon,
      isActive: isActive !== undefined ? isActive : department.isActive
    })

    res.json({
      success: true,
      message: 'Department updated successfully',
      data: department
    })
  } catch (error) {
    next(error)
  }
}

export const deleteDepartment = async (req, res, next) => {
  try {
    const department = await Department.findByPk(req.params.id)

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      })
    }

    await department.destroy()

    res.json({
      success: true,
      message: 'Department deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}
