import { useState } from 'react'
import { useCart } from '@/context/CartContext'
import type { Product } from '@/types'
import { getErrorMessage } from '@/utils/errors'

/** Size / colour choice plus "add to bag" for one product. Single options are preselected. */
export const useAddToBag = (product: Product) => {
  const { addItem } = useCart()
  const [size, setSizeValue] = useState(product.variants.length === 1 ? product.variants[0] : '')
  const [color, setColorValue] = useState(product.colors.length === 1 ? product.colors[0] : '')
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState('')

  const setSize = (value: string) => {
    setError('')
    setSizeValue(value)
  }
  const setColor = (value: string) => {
    setError('')
    setColorValue(value)
  }

  /** Resolves to true once the item is in the bag. */
  const add = async (): Promise<boolean> => {
    if (product.variants.length > 0 && !size) {
      setError('Choose a size first.')
      return false
    }
    if (product.colors.length > 0 && !color) {
      setError('Choose a colour first.')
      return false
    }
    setIsAdding(true)
    try {
      await addItem(product, size || null, color || null, 1)
      return true
    } catch (err) {
      setError(getErrorMessage(err, 'Could not add this to your bag. Try again.'))
      return false
    } finally {
      setIsAdding(false)
    }
  }

  return { size, setSize, color, setColor, isAdding, error, add }
}
