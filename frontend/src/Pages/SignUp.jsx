import { useState } from 'react'
import CustomTextField from '../Components/CustomTextField/Input'
import '../Style/Login.css'
import '../Style/SignUp.css'
import googleLogo from '../Assets/google_logo.webp'
import { useNavigate } from 'react-router-dom'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import sahayogLogo from '../Assets/logo.png'
import { authAPI, ApiError } from '../utils/api'
import { validators } from '../utils/validation'
import { useFormHandler } from '../hooks/useFormHandler'

function SignUp() {
  const navigate = useNavigate()

  const {
    formData,
    errors,
    setErrors,
    loading,
    setLoading,
    handleChange,
  } = useFormHandler({ name: '', email: '', password: '', confirmPassword: '' })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const validateFields = () => {
    const newErrors = {}

    const nameError = validators.name(formData.name)
    if (nameError) newErrors.name = nameError

    const emailError = validators.email(formData.email)
    if (emailError) newErrors.email = emailError

    const passwordError = validators.password(formData.password)
    if (passwordError) newErrors.password = passwordError

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSignUp = async (e) => {
    e.preventDefault()

    if (!validateFields()) return

    setLoading(true)
    setErrors({})

    try {
      const data = await authAPI.signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      })

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      navigate('/dashboard')
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 409) {
          setErrors({ form: 'An account with this email already exists' })
        } else {
          setErrors({
            form: error.data?.message || 'Signup failed. Please try again.',
          })
        }
      } else {
        setErrors({ form: 'Unexpected error occurred' })
        console.error(error)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='container'>
      <form onSubmit={handleSignUp}>
        <div className='title'>
          <p>Sign up to get started</p>
        </div>

        <div className='logo'>
          <img src={sahayogLogo} alt='Sahayog Logo' />
        </div>

        <CustomTextField
          label='Full Name'
          placeholder='Enter Your Full Name'
          value={formData.name}
          onChange={handleChange('name')}
        />
        {errors.name && <p className='error-text'>{errors.name}</p>}

        <CustomTextField
          label='Email'
          placeholder='Enter Your Email Address'
          type='email'
          value={formData.email}
          onChange={handleChange('email')}
        />
        {errors.email && <p className='error-text'>{errors.email}</p>}

        <div className='password-wrapper'>
          <CustomTextField
            label='Password'
            placeholder='Enter Your Password'
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleChange('password')}
          />
          <span
            className='eye-icon'
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>
        {errors.password && <p className='error-text'>{errors.password}</p>}

        <div className='password-wrapper'>
          <CustomTextField
            label='Confirm Password'
            placeholder='Confirm Your Password'
            type={showConfirmPassword ? 'text' : 'password'}
            value={formData.confirmPassword}
            onChange={handleChange('confirmPassword')}
          />
          <span
            className='eye-icon'
            onClick={() =>
              setShowConfirmPassword(!showConfirmPassword)
            }
          >
            {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>
        {errors.confirmPassword && (
          <p className='error-text'>{errors.confirmPassword}</p>
        )}

        {errors.form && <p className='error-text'>{errors.form}</p>}

        <div className='login-btn'>
          <button type='submit' disabled={loading}>
            {loading ? 'Signing Up...' : 'Sign Up'}
          </button>
        </div>

        <div className='text'>
          <p>OR</p>
          <div className='google-signup'>
            <img src={googleLogo} alt='Google' width='20' height='20' />
            <span>Sign up with Google</span>
          </div>
          <p>
            Already have an account?
            <span onClick={() => navigate('/login')}> Login</span>
          </p>
        </div>
      </form>
    </div>
  )
}

export default SignUp
