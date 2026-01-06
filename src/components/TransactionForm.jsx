// src/components/TransactionForm.jsx - Version Améliorée
import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './TransactionForm.css'

const TransactionForm = ({ onAddTransaction }) => {
  const [formData, setFormData] = useState({
    type: 'depense',
    amount: '',
    description: '',
    category: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errors, setErrors] = useState({})

  const categories = {
    revenu: [
      { value: 'Salaire', color: '#00C9FF' },
      { value: 'Investissement', color: '#7CFFC4' },
      { value: 'Cadeau', color: '#FF9A9E' },
      { value: 'Freelance', color: '#A6C1EE' },
      { value: 'Autre', color: '#D4B5B0' }
    ],
    depense: [
      { value: 'Alimentation',  color: '#FF416C' },
      { value: 'Logement', color: '#FF4B2B' },
      { value: 'Transport', color: '#36D1DC' },
      { value: 'Loisirs', color: '#8A2387' },
      { value: 'Santé', color: '#FF5E62' },
      { value: 'Éducation', color: '#7F00FF' },
      { value: 'Abonnements', color: '#00B4DB' },
      { value: 'Autre', color: '#F46B45' }
    ]
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Veuillez entrer un montant valide'
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'La description est requise'
    } else if (formData.description.length > 100) {
      newErrors.description = 'Maximum 100 caractères'
    }
    
    if (!formData.category) {
      newErrors.category = 'Veuillez sélectionner une catégorie'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setIsSubmitting(true)
    setErrors({})
    
    try {
      // Simulation d'un appel API
      await new Promise(resolve => setTimeout(resolve, 800))
      
      const newTransaction = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        type: formData.type,
        amount: parseFloat(formData.amount),
        description: formData.description.trim(),
        category: formData.category,
        created_at: new Date().toISOString(),
        color: categories[formData.type].find(cat => cat.value === formData.category)?.color || 
               (formData.type === 'revenu' ? '#00C9FF' : '#FF416C')
      }
      
      onAddTransaction(newTransaction)
      setIsSuccess(true)
      
      // Réinitialisation après succès
      setTimeout(() => {
        setFormData({
          type: 'depense',
          amount: '',
          description: '',
          category: ''
        })
        setIsSuccess(false)
      }, 2000)
      
    } catch (error) {
      setErrors({ submit: 'Une erreur est survenue. Veuillez réessayer.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
      ...(field === 'type' && { category: '' })
    }))
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const formatAmount = (value) => {
    const num = value.replace(/\D/g, '')
    if (!num) return ''
    return new Intl.NumberFormat('fr-FR').format(parseInt(num))
  }

  return (
    <motion.div 
      className="transaction-form-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="form-header">
        <h3>
          <span className="form-icon"></span>
          Nouvelle Transaction
        </h3>
        <p className="form-subtitle">Suivez vos finances en un instant</p>
      </div>

      <AnimatePresence>
        {isSuccess && (
          <motion.div
            className="success-message"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            ✅ Transaction ajoutée avec succès !
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="transaction-form" noValidate>
        {/* Type de transaction */}
        <div className="form-group">
          <label className="form-label">
            Type de transaction
            <span className="required-indicator">*</span>
          </label>
          <div className="type-toggle">
            <button
              type="button"
              className={`toggle-btn ${formData.type === 'revenu' ? 'active' : ''}`}
              onClick={() => handleChange('type', 'revenu')}
              data-type="revenu"
              aria-pressed={formData.type === 'revenu'}
            >
              <span className="toggle-icon"></span>
              <span>Revenu</span>
              <div className="toggle-indicator"></div>
            </button>
            <button
              type="button"
              className={`toggle-btn ${formData.type === 'depense' ? 'active' : ''}`}
              onClick={() => handleChange('type', 'depense')}
              data-type="depense"
              aria-pressed={formData.type === 'depense'}
            >
              <span className="toggle-icon"></span>
              <span>Dépense</span>
              <div className="toggle-indicator"></div>
            </button>
          </div>
        </div>

        {/* Montant */}
        <div className="form-group">
          <label className="form-label" htmlFor="amount">
            Montant (FCFA)
            <span className="required-indicator">*</span>
          </label>
          <div className={`input-with-icon ${errors.amount ? 'has-error' : ''}`}>
            <span className="input-icon">FCFA</span>
            <input
              id="amount"
              type="text"
              value={formData.amount ? formatAmount(formData.amount) : ''}
              onChange={(e) => handleChange('amount', e.target.value)}
              placeholder="0"
              required
              aria-label="Montant de la transaction"
              aria-describedby={errors.amount ? 'amount-error' : undefined}
            />
          </div>
          {errors.amount && (
            <div id="amount-error" className="error-message">
              ⚠️ {errors.amount}
            </div>
          )}
        </div>

        {/* Description */}
        <div className="form-group">
          <label className="form-label" htmlFor="description">
            Description
            <span className="required-indicator">*</span>
            <span className="character-count">
              {formData.description.length}/100
            </span>
          </label>
          <div className={`input-with-icon ${errors.description ? 'has-error' : ''}`}>
            <span className="input-icon"></span>
            <input
              id="description"
              type="text"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              maxLength="100"
              placeholder="Ex: Salaire mensuel, Courses supermarché..."
              required
              aria-label="Description de la transaction"
              aria-describedby={errors.description ? 'description-error' : undefined}
            />
          </div>
          {errors.description && (
            <div id="description-error" className="error-message">
              ⚠️ {errors.description}
            </div>
          )}
        </div>

        {/* Catégorie */}
        <div className="form-group">
          <label className="form-label" htmlFor="category">
            Catégorie
            <span className="required-indicator">*</span>
          </label>
          <div className="category-grid">
            {categories[formData.type].map(({ value, icon, color }) => (
              <motion.button
                key={value}
                type="button"
                className={`category-option ${formData.category === value ? 'selected' : ''}`}
                onClick={() => handleChange('category', value)}
                style={{
                  '--category-color': color,
                  borderColor: formData.category === value ? color : 'transparent'
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="category-icon">{icon}</span>
                <span className="category-label">{value}</span>
              </motion.button>
            ))}
          </div>
          {errors.category && (
            <div className="error-message">
              ⚠️ {errors.category}
            </div>
          )}
        </div>

        {errors.submit && (
          <div className="error-message submit-error">
            ⚠️ {errors.submit}
          </div>
        )}

        {/* Bouton de soumission */}
        <motion.button
          type="submit"
          className={`submit-btn ${isSubmitting ? 'submitting' : ''} ${isSuccess ? 'success' : ''}`}
          disabled={isSubmitting}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="btn-content">
            <span className="btn-icon">
              {isSubmitting ? '' : isSuccess ? '' : ''}
            </span>
            <span className="btn-text">
              {isSubmitting ? 'Ajout en cours...' : 
               isSuccess ? 'Ajouté !' : 'Ajouter Transaction'}
            </span>
          </div>
          {isSubmitting && (
            <div className="loading-indicator">
              <div className="spinner"></div>
            </div>
          )}
        </motion.button>

        <div className="form-footer">
          <p className="form-hint">
             Astuce : Utilisez des catégories spécifiques pour un meilleur suivi
          </p>
        </div>
      </form>
    </motion.div>
  )
}

export default TransactionForm