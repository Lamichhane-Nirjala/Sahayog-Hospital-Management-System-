import express from 'express'
import { getAllDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment } from '../controllers/departmentController.js'
import { authenticate, authorizeAdmin } from '../middleware/auth.js'

const router = express.Router()

router.get('/', getAllDepartments)
router.get('/:id', getDepartmentById)
router.post('/', authenticate, authorizeAdmin, createDepartment)
router.put('/:id', authenticate, authorizeAdmin, updateDepartment)
router.delete('/:id', authenticate, authorizeAdmin, deleteDepartment)

export default router
