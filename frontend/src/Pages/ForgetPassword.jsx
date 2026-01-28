import { useState } from 'react'
import CustomTextField from '../Components/CustomTextField/Input'
import '../Style/ForgetPassword.css'
import { useNavigate } from 'react-router'
import sahayogLogo from '../Assets/logo.png'
import { authAPI, ApiError } from '../utils/api'
import { validators } from '../utils/validation'

function ForgetPassword() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validate email
    const emailError = validators.email(email)
    if (emailError) {
      setError(emailError)
      return
    }

    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      await authAPI.forgotPassword(email)
      setSuccess(true)
      setEmail('')
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 404) {
          setError('No account found with this email address')
        } else if (err.status === 0) {
          setError(err.message)
        } else {
          setError('Failed to send reset link. Please try again.')
        }
      } else {
        setError('An unexpected error occurred')
        console.error('Forgot password error:', err)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className='container'>
        <form className='forget-form' onSubmit={handleSubmit}>
          <div className='title'>
            <p>Forgot Password</p>
          </div>
          <div className='logo'>
            <img src={sahayogLogo} alt='Sahayog Logo' />
          </div>

          <p className='subtitle'>
            Enter your email address and we'll send you a password reset link.
          </p>

          <CustomTextField
            label='Email Address'
            placeholder='Enter your registered email'
            type='email'
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
              setSuccess(false)
            }}
          />

          {error && <p className='error-text'>{error}</p>}
          {success && (
            <p className='success-text'>
              Password reset link sent! Please check your email.
            </p>
          )}

          <div className='reset-btn'>
            <button type='submit' disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </div>

          <div className='back-login'>
            <span onClick={() => navigate('/login')}>← Back to Login</span>
          </div>
        </form>
      </div>
    </>
  )
}

export default ForgetPassword
