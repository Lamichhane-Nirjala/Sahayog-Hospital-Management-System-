import { useState } from 'react'
import toast from 'react-hot-toast'

/**
 * Shared hook for card payment form state and validation.
 * Eliminates duplicated card handling logic across payment pages.
 */
export function useCardPayment() {
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
  })

  const handleCardChange = (e) => {
    const { name, value } = e.target
    setCardDetails(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const validateCardDetails = () => {
    if (!cardDetails.cardNumber || cardDetails.cardNumber.length < 13) {
      toast.error('Invalid card number')
      return false
    }
    if (!cardDetails.cardName) {
      toast.error('Card holder name is required')
      return false
    }
    if (!cardDetails.expiryDate || !/^\d{2}\/\d{2}$/.test(cardDetails.expiryDate)) {
      toast.error('Invalid expiry date (MM/YY)')
      return false
    }
    if (!cardDetails.cvv || cardDetails.cvv.length < 3) {
      toast.error('Invalid CVV')
      return false
    }
    return true
  }

  const resetCard = () => {
    setCardDetails({
      cardNumber: '',
      cardName: '',
      expiryDate: '',
      cvv: '',
    })
  }

  return {
    cardDetails,
    handleCardChange,
    validateCardDetails,
    resetCard
  }
}
