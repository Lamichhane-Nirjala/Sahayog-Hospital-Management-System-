import { useState } from 'react'
import CustomTextField from '../Components/CustomTextField/Input'
import '../Style/Login.css'
import { useNavigate } from 'react-router-dom'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import sahayogLogo from '../Assets/logo.png'
import { authAPI, ApiError } from '../utils/api'
import { validators } from '../utils/validation'

function Login() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({
      ...prev,
      [field]: e.target.value,
    }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }))
    }
  }

  const validateFields = () => {
    const newErrors = {}

    const emailError = validators.email(formData.email)
    if (emailError) newErrors.email = emailError

    const passwordError = validators.password(formData.password)
    if (passwordError) newErrors.password = passwordError

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleLogin = async (e) => {
    e.preventDefault()

    // Validate before submitting
    if (!validateFields()) {
      return
    }

    setLoading(true)
    setErrors({})

    try {
      const data = await authAPI.login(formData.email, formData.password)

      // Save token and user info
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      // Redirect to dashboard
      navigate('/dashboard')
    } catch (error) {
      if (error instanceof ApiError) {
        // Handle specific error cases
        if (error.status === 401) {
          setErrors({ form: 'Invalid email or password' })
        } else if (error.status === 404) {
          setErrors({ form: 'User not found. Please sign up first.' })
        } else if (error.status === 0) {
          setErrors({ form: error.message })
        } else {
          setErrors({ form: 'Login failed. Please try again.' })
        }
      } else {
        setErrors({ form: 'An unexpected error occurred' })
        console.error('Login error:', error)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='container'>
      <form onSubmit={handleLogin}>
        <div className='title'>
          <p>Log in to your account</p>
        </div>

        <div className='logo'>
          <img src={sahayogLogo} alt='Sahayog Logo' />
        </div>

        <CustomTextField
          label='Username / Email'
          placeholder='Enter your email'
          value={formData.email}
          onChange={handleChange('email')}
        />
        {errors.email && <p className='error-text'>{errors.email}</p>}

        <div className='password-wrapper'>
          <CustomTextField
            label='Password'
            placeholder='Enter your password'
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleChange('password')}
          />

          <span
            className='eye-icon'
            onClick={() => setShowPassword(!showPassword)}
            role='button'
            tabIndex={0}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>
        {errors.password && <p className='error-text'>{errors.password}</p>}

        {errors.form && <p className='error-text'>{errors.form}</p>}

        <div
          className='forget-password'
          onClick={() => navigate('/forgot-password')}
        >
          Forgot Password?
        </div>

        <div className='login-btn'>
          <button type='submit' disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </div>

        <div className='text'>
          <p>OR</p>
          <p>
            Don&apos;t have an account?
            <span onClick={() => navigate('/signup')}> Sign Up</span>
          </p>
        </div>
      </form>
    </div>
  )
}

export default Login
