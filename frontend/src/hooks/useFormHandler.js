import { useState } from 'react'

/**
 * Shared hook for form state management.
 * Eliminates duplicated form handling logic across Login, SignUp, etc.
 *
 * @param {object} initialState - Initial form field values
 */
export function useFormHandler(initialState) {
  const [formData, setFormData] = useState(initialState)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({
      ...prev,
      [field]: e.target.value,
    }))
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }))
    }
  }

  const setFieldError = (field, message) => {
    setErrors((prev) => ({ ...prev, [field]: message }))
  }

  const clearErrors = () => setErrors({})

  const resetForm = () => {
    setFormData(initialState)
    setErrors({})
    setLoading(false)
  }

  return {
    formData,
    setFormData,
    errors,
    setErrors,
    loading,
    setLoading,
    handleChange,
    setFieldError,
    clearErrors,
    resetForm
  }
}
