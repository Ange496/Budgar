// src/components/BudgetOverview.jsx
import React, { useMemo, useState, useEffect, useCallback, memo } from 'react'
import { 
  Target, 
  AlertCircle, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  CheckCircle, 
  Euro, 
  ArrowLeft, 
  ArrowRight, 
  DollarSign, 
  PieChart, 
  Settings, 
  X,
  ChevronDown,
  ChevronUp,
  Zap,
  BarChart3,
  Wallet,
  Clock,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Award,
  Sparkles,
  Loader2,
  Eye,
  EyeOff
} from 'lucide-react'

// Icônes SVG optimisées avec Lucide React
const CustomIcon = memo(({ children, size = 20, color = 'currentColor' }) => (
  <div style={{ 
    width: size, 
    height: size, 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center' 
  }}>
    {children}
  </div>
))

CustomIcon.displayName = 'CustomIcon'

// Composants mémoïsés
const ProgressBar = memo(({ percentage, color, label, showLabel = true, animated = true }) => {
  const [animatedPercentage, setAnimatedPercentage] = useState(0)
  
  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => {
        setAnimatedPercentage(percentage)
      }, 100)
      return () => clearTimeout(timer)
    } else {
      setAnimatedPercentage(percentage)
    }
  }, [percentage, animated])
  
  return (
    <div className="progress-bar-container">
      {showLabel && (
        <div className="progress-bar-label">
          <span>{label}</span>
          <span className="percentage">{Math.min(animatedPercentage, 100).toFixed(1)}%</span>
        </div>
      )}
      <div className="progress-bar-track">
        <div 
          className="progress-bar-fill"
          style={{ 
            width: `${Math.min(animatedPercentage, 100)}%`,
            background: color,
            transition: animated ? 'width 1s cubic-bezier(0.4, 0, 0.2, 1)' : 'none'
          }}
        >
          {percentage > 100 && (
            <div className="overflow-indicator">
              +{Math.min(percentage - 100, 25).toFixed(0)}%
            </div>
          )}
        </div>
        <div className="progress-markers">
          <div className="marker" style={{ left: '50%' }}></div>
          <div className="marker warning" style={{ left: '75%' }}></div>
          <div className="marker danger" style={{ left: '100%' }}></div>
        </div>
      </div>
    </div>
  )
})

ProgressBar.displayName = 'ProgressBar'

const StatCard = memo(({ title, subtitle, value, icon, trend, color, onClick, loading = false }) => (
  <div 
    className={`stat-card ${color}`}
    onClick={onClick}
    style={{ cursor: onClick ? 'pointer' : 'default' }}
  >
    <div className="stat-header">
      <div className="stat-icon-wrapper">
        <div className="stat-icon">
          {icon}
        </div>
        <div className="stat-titles">
          <h4>{title}</h4>
          {subtitle && <span className="stat-subtitle">{subtitle}</span>}
        </div>
      </div>
      {trend && (
        <div className={`trend-badge ${trend.value > 0 ? 'up' : 'down'}`}>
          {trend.value > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          <span>{Math.abs(trend.value).toFixed(1)}%</span>
        </div>
      )}
    </div>
    
    <div className="stat-content">
      {loading ? (
        <div className="loading-value">
          <Loader2 size={20} className="spin" />
        </div>
      ) : (
        <>
          <p className="stat-value">{value}</p>
          {trend && trend.label && (
            <span className="trend-label">{trend.label}</span>
          )}
        </>
      )}
    </div>
  </div>
))

StatCard.displayName = 'StatCard'

const AlertMessage = memo(({ type, title, message, icon, action }) => {
  const icons = {
    success: <CheckCircle size={20} />,
    warning: <AlertCircle size={20} />,
    danger: <AlertCircle size={20} />,
    info: <AlertCircle size={20} />
  }
  
  return (
    <div className={`alert-message ${type}`}>
      <div className="alert-icon">
        {icon || icons[type]}
      </div>
      <div className="alert-content">
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
      {action && (
        <button className="alert-action" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  )
})

AlertMessage.displayName = 'AlertMessage'

// Fonction de formatage FCFA
const formatFCFA = (amount) => {
  if (amount === 0 || amount === null || amount === undefined) return '0 FCFA'
  
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace('.', ',') + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace('.', ',') + 'k'
  }
  return num.toString()
}

const BudgetOverview = ({ transactions = [], budgets = [], loading = false }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth())
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [customBudget, setCustomBudget] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const [showBudgetSettings, setShowBudgetSettings] = useState(false)
  const [expandedSections, setExpandedSections] = useState({
    overview: true,
    categories: false,
    projections: true
  })
  const [showDetails, setShowDetails] = useState(true)
  const [isEditingBudget, setIsEditingBudget] = useState(false)

  // Détection de la taille d'écran avec debounce
  useEffect(() => {
    let timeoutId
    const checkScreenSize = () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => {
        setIsMobile(window.innerWidth < 768)
      }, 100)
    }
    
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => {
      window.removeEventListener('resize', checkScreenSize)
      clearTimeout(timeoutId)
    }
  }, [])

  // Obtenir les mois disponibles avec mémoïsation
  const availableMonths = useMemo(() => {
    const monthsSet = new Set()
    transactions.forEach(transaction => {
      if (transaction.created_at) {
        const date = new Date(transaction.created_at)
        monthsSet.add(`${date.getFullYear()}-${date.getMonth()}`)
      }
    })
    
    // Ajouter le mois actuel s'il n'y a pas de transactions
    const now = new Date()
    monthsSet.add(`${now.getFullYear()}-${now.getMonth()}`)
    
    return Array.from(monthsSet)
      .sort((a, b) => b.localeCompare(a)) // Tri décroissant
      .map(key => {
        const [year, month] = key.split('-').map(Number)
        return { year, month }
      })
  }, [transactions])

  // Calculer les données budgétaires avec mémoïsation avancée
  const budgetData = useMemo(() => {
    if (loading) return {
      averageMonthlyExpense: 0,
      currentMonthExpenses: 0,
      targetBudget: 0,
      percentage: 0,
      trend: 0,
      projectedAnnualExpense: 0,
      overspentCategories: [],
      remainingBudget: 0,
      dailyAverage: 0,
      dailyBudgetRemaining: 0,
      isOverBudget: false,
      daysLeft: 0,
      daysPassed: 0,
      daysInMonth: 30,
      monthlyBreakdown: [],
      categorySpending: {},
      savingOpportunity: 0
    }

    const monthlyExpenses = {}
    const currentDate = new Date()
    const selectedDate = new Date(selectedYear, selectedMonth, 1)

    // Calculer les dépenses mensuelles
    transactions.forEach(transaction => {
      if (transaction.type === 'depense' && transaction.amount && transaction.created_at) {
        const date = new Date(transaction.created_at)
        const monthKey = `${date.getFullYear()}-${date.getMonth()}`
        
        if (!monthlyExpenses[monthKey]) {
          monthlyExpenses[monthKey] = {
            total: 0,
            categories: {},
            transactions: []
          }
        }
        monthlyExpenses[monthKey].total += transaction.amount

        if (transaction.category) {
          if (!monthlyExpenses[monthKey].categories[transaction.category]) {
            monthlyExpenses[monthKey].categories[transaction.category] = 0
          }
          monthlyExpenses[monthKey].categories[transaction.category] += transaction.amount
        }
        
        monthlyExpenses[monthKey].transactions.push(transaction)
      }
    })

    // Moyennes mensuelles (sur les 6 derniers mois)
    const last6Months = Object.entries(monthlyExpenses)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 6)
    
    const averageMonthlyExpense = last6Months.length > 0 
      ? last6Months.reduce((sum, [, data]) => sum + data.total, 0) / last6Months.length 
      : 0

    // Dépenses du mois sélectionné
    const selectedMonthKey = `${selectedYear}-${selectedMonth}`
    const currentMonthData = monthlyExpenses[selectedMonthKey] || { total: 0, categories: {}, transactions: [] }
    const currentMonthExpenses = currentMonthData.total

    // Budget cible (priorité: budget personnalisé > budgets définis > moyenne historique)
    let targetBudget = customBudget
    
    if (!targetBudget && budgets.length > 0) {
      const currentMonthBudget = budgets.find(b => 
        b.month === selectedMonth + 1 && b.year === selectedYear
      )
      if (currentMonthBudget) {
        targetBudget = currentMonthBudget.amount
      }
    }
    
    if (!targetBudget) {
      targetBudget = averageMonthlyExpense || 100000 // Valeur par défaut
    }

    // Tendance par rapport au mois précédent
    const prevMonth = selectedMonth === 0 ? 11 : selectedMonth - 1
    const prevYear = selectedMonth === 0 ? selectedYear - 1 : selectedYear
    const prevMonthKey = `${prevYear}-${prevMonth}`
    const prevMonthExpenses = monthlyExpenses[prevMonthKey]?.total || 0
    
    let trend = 0
    if (prevMonthExpenses > 0) {
      trend = ((currentMonthExpenses - prevMonthExpenses) / prevMonthExpenses) * 100
    } else if (currentMonthExpenses > 0) {
      trend = 100
    }

    // Catégories dépassant le budget
    const categoryBudgets = budgets.filter(b => b.category)
    const overspentCategories = []
    const categorySpending = {}
    
    Object.entries(currentMonthData.categories).forEach(([category, amount]) => {
      categorySpending[category] = amount
      
      const categoryBudget = categoryBudgets.find(b => 
        b.category === category && b.month === selectedMonth + 1 && b.year === selectedYear
      )
      if (categoryBudget && amount > categoryBudget.amount) {
        overspentCategories.push({
          category,
          spent: amount,
          budget: categoryBudget.amount,
          percentage: (amount / categoryBudget.amount) * 100,
          overspentAmount: amount - categoryBudget.amount
        })
      }
    })

    // Projet annuel
    const currentYearExpenses = Object.entries(monthlyExpenses)
      .filter(([key]) => key.startsWith(selectedYear.toString()))
      .reduce((sum, [, data]) => sum + data.total, 0)

    const monthsWithData = Math.max(Object.keys(monthlyExpenses).filter(key => 
      key.startsWith(selectedYear.toString())
    ).length, 1)
    
    const projectedAnnualExpense = (currentYearExpenses / monthsWithData) * 12

    // Jours restants dans le mois
    const today = new Date()
    const isCurrentMonth = selectedYear === today.getFullYear() && selectedMonth === today.getMonth()
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate()
    const daysLeft = isCurrentMonth ? Math.max(daysInMonth - today.getDate(), 0) : 0
    const daysPassed = daysInMonth - daysLeft

    // Analyse détaillée des dépenses
    const monthlyBreakdown = Object.entries(currentMonthData.categories)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: currentMonthExpenses > 0 ? (amount / currentMonthExpenses) * 100 : 0
      }))
      .sort((a, b) => b.amount - a.amount)

    // Opportunité d'économies
    const savingOpportunity = monthlyBreakdown
      .slice(0, 3)
      .reduce((sum, item) => sum + (item.amount * 0.1), 0) // 10% d'économies potentielles

    return {
      averageMonthlyExpense,
      currentMonthExpenses,
      targetBudget,
      percentage: targetBudget > 0 ? (currentMonthExpenses / targetBudget) * 100 : 0,
      trend,
      projectedAnnualExpense,
      overspentCategories,
      remainingBudget: Math.max(targetBudget - currentMonthExpenses, 0),
      dailyAverage: daysPassed > 0 ? currentMonthExpenses / daysPassed : 0,
      dailyBudgetRemaining: daysLeft > 0 ? Math.max(targetBudget - currentMonthExpenses, 0) / daysLeft : 0,
      isOverBudget: currentMonthExpenses > targetBudget,
      daysLeft,
      daysPassed,
      daysInMonth,
      monthlyBreakdown,
      categorySpending,
      savingOpportunity,
      transactionCount: currentMonthData.transactions.length,
      avgTransactionAmount: currentMonthData.transactions.length > 0
        ? currentMonthExpenses / currentMonthData.transactions.length
        : 0
    }
  }, [transactions, selectedMonth, selectedYear, customBudget, budgets, loading])

  // Calculer la recommandation de budget
  const budgetRecommendation = useMemo(() => {
    if (loading) return 100000
    
    const { averageMonthlyExpense, currentMonthExpenses } = budgetData
    
    if (averageMonthlyExpense === 0 && currentMonthExpenses === 0) return 100000
    
    // Recommandation basée sur la moyenne, tendance et inflation
    const safetyMargin = 1.15 // 15% de marge de sécurité
    const inflationAdjustment = 1.05 // 5% pour l'inflation
    const recommended = Math.max(averageMonthlyExpense, currentMonthExpenses) * safetyMargin * inflationAdjustment
    
    // Arrondir à la centaine supérieure
    return Math.ceil(recommended / 100) * 100
  }, [budgetData, loading])

  // Gestion du changement de mois
  const handleMonthChange = useCallback((direction) => {
    setSelectedMonth(prev => {
      let newMonth = prev
      let newYear = selectedYear
      
      if (direction === 'prev') {
        if (prev === 0) {
          newMonth = 11
          newYear -= 1
        } else {
          newMonth = prev - 1
        }
      } else {
        if (prev === 11) {
          newMonth = 0
          newYear += 1
        } else {
          newMonth = prev + 1
        }
      }
      
      // Vérifier si le mois est disponible
      const isAvailable = availableMonths.some(m => m.year === newYear && m.month === newMonth)
      if (!isAvailable && direction === 'next') {
        const now = new Date()
        if (newYear > now.getFullYear() || (newYear === now.getFullYear() && newMonth > now.getMonth())) {
          return prev // Ne pas aller dans le futur sans données
        }
      }
      
      setSelectedYear(newYear)
      return newMonth
    })
  }, [selectedYear, availableMonths])

  // Formater le nom du mois
  const getMonthName = useCallback((monthIndex) => {
    const date = new Date(selectedYear, monthIndex, 1)
    return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
  }, [selectedYear])

  // Appliquer la recommandation
  const applyRecommendation = useCallback(() => {
    setCustomBudget(budgetRecommendation)
    setIsEditingBudget(false)
    setShowBudgetSettings(false)
  }, [budgetRecommendation])

  // Calculer la couleur de progression
  const getProgressColor = useCallback((percentage) => {
    if (percentage < 50) return 'linear-gradient(90deg, #00C49F, #00E5B0)'
    if (percentage < 75) return 'linear-gradient(90deg, #FFBB28, #FFD166)'
    if (percentage < 100) return 'linear-gradient(90deg, #FF8042, #FF9E64)'
    return 'linear-gradient(90deg, #ef4444, #f87171)'
  }, [])

  // Gestion des sections expansibles
  const toggleSection = useCallback((section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }, [])

  // Récupérer l'alerte budget
  const getBudgetAlert = useMemo(() => {
    const { percentage, isOverBudget, remainingBudget, currentMonthExpenses, targetBudget } = budgetData
    
    if (isOverBudget) {
      return {
        type: 'danger',
        title: 'Budget dépassé !',
        message: `Vous avez dépassé votre budget de ${formatFCFA(currentMonthExpenses - targetBudget)}`,
        icon: <AlertCircle size={20} />,
        action: {
          label: 'Ajuster le budget',
          onClick: () => setShowBudgetSettings(true)
        }
      }
    }
    
    if (percentage > 90) {
      return {
        type: 'warning',
        title: 'Budget presque épuisé',
        message: `Il reste ${formatFCFA(remainingBudget)} (${(100 - percentage).toFixed(1)}%)`,
        icon: <AlertCircle size={20} />,
        action: {
          label: 'Réduire les dépenses',
          onClick: () => toggleSection('categories')
        }
      }
    }
    
    if (percentage < 30) {
      return {
        type: 'success',
        title: 'Excellent contrôle !',
        message: `Vous avez utilisé seulement ${percentage.toFixed(1)}% de votre budget`,
        icon: <Award size={20} />,
        action: {
          label: 'Voir les détails',
          onClick: () => setShowDetails(true)
        }
      }
    }
    
    return {
      type: 'info',
      title: 'Contrôle budgétaire optimal',
      message: `Vous avez utilisé ${percentage.toFixed(1)}% de votre budget`,
      icon: <CheckCircle size={20} />,
      action: null
    }
  }, [budgetData, toggleSection])

  // CSS en ligne pour éviter les fichiers externes
  const styles = `
    .budget-overview {
      --primary: #00BFFF;
      --primary-light: #00BFFF;
      --success: #00C49F;
      --warning: #FFBB28;
      --danger: #ef4444;
      --info: #3B82F6;
      --background: #ffffff;
      --surface: #f8fafc;
      --border: #e2e8f0;
      --text: #0f172a;
      --text-light: #64748b;
      --shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      --shadow-lg: 0 10px 40px rgba(0, 0, 0, 0.12);
      --radius: 16px;
      --radius-sm: 8px;
      --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: var(--background);
      color: var(--text);
      animation: fadeIn 0.6s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateX(-20px); }
      to { opacity: 1; transform: translateX(0); }
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .spin {
      animation: spin 1s linear infinite;
    }

    .budget-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .header-left h2 {
      font-size: 1.75rem;
      font-weight: 800;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 0.5rem;
    }

    .header-subtitle {
      color: var(--text-light);
      font-size: 0.95rem;
    }

    .header-actions {
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .budget-period-selector {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: var(--surface);
      padding: 0.5rem;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
    }

    .period-nav {
      width: 36px;
      height: 36px;
      border: none;
      background: var(--background);
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: var(--transition);
      color: var(--text);
    }

    .period-nav:hover:not(:disabled) {
      background: var(--primary-light);
      color: white;
      transform: translateY(-2px);
    }

    .period-nav:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .current-period {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      padding: 0.5rem 1rem;
      min-width: 180px;
      justify-content: center;
    }

    .settings-btn {
      width: 44px;
      height: 44px;
      border: none;
      background: linear-gradient(135deg, var(--primary), var(--success));
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: var(--transition);
      color: white;
    }

    .settings-btn:hover, .settings-btn.active {
      transform: translateY(-2px) rotate(180deg);
      box-shadow: var(--shadow);
    }

    .budget-settings-panel {
      background: var(--surface);
      border-radius: var(--radius);
      padding: 1.5rem;
      margin-bottom: 2rem;
      animation: slideIn 0.3s ease;
      border: 1px solid var(--border);
      box-shadow: var(--shadow);
    }

    .settings-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .settings-header h4 {
      font-size: 1.1rem;
      font-weight: 700;
    }

    .close-settings {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: var(--text-light);
      transition: var(--transition);
    }

    .close-settings:hover {
      color: var(--danger);
    }

    .settings-content {
      display: grid;
      gap: 1.5rem;
    }

    .setting-group label {
      display: block;
      margin-bottom: 0.75rem;
      font-weight: 600;
      color: var(--text);
    }

    .budget-input-group {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .custom-budget-input {
      flex: 1;
      padding: 0.75rem 1rem;
      border: 2px solid var(--border);
      border-radius: var(--radius-sm);
      font-size: 1rem;
      transition: var(--transition);
    }

    .custom-budget-input:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(0, 191, 255, 0.1);
    }

    .currency {
      font-weight: 600;
      color: var(--text-light);
      min-width: 60px;
    }

    .recommendation-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: linear-gradient(135deg, rgba(0, 191, 255, 0.1), rgba(0, 196, 159, 0.1));
      border-radius: var(--radius-sm);
      border: 1px solid rgba(0, 191, 255, 0.2);
    }

    .recommendation-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .recommendation-info strong {
      font-size: 1.25rem;
      display: block;
      color: var(--text);
    }

    .recommendation-info small {
      font-size: 0.8rem;
      color: var(--text-light);
    }

    .apply-recommendation-btn {
      padding: 0.5rem 1.5rem;
      background: linear-gradient(135deg, var(--primary), var(--success));
      color: white;
      border: none;
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-weight: 600;
      transition: var(--transition);
    }

    .apply-recommendation-btn:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow);
    }

    .budget-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: var(--surface);
      border-radius: var(--radius);
      padding: 1.5rem;
      border: 1px solid var(--border);
      transition: var(--transition);
      position: relative;
      overflow: hidden;
    }

    .stat-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: var(--primary);
      opacity: 0.5;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
    }

    .stat-card.target::before { background: linear-gradient(90deg, var(--primary), var(--primary-light)); }
    .stat-card.current::before { background: linear-gradient(90deg, var(--success), #00E5B0); }
    .stat-card.remaining::before { background: linear-gradient(90deg, var(--warning), #FFD166); }

    .stat-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .stat-icon-wrapper {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .stat-card.current .stat-icon {
      background: linear-gradient(135deg, var(--success), #00E5B0);
    }

    .stat-card.remaining .stat-icon {
      background: linear-gradient(135deg, var(--warning), #FFD166);
    }

    .stat-titles h4 {
      font-size: 1rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }

    .stat-subtitle {
      font-size: 0.8rem;
      color: var(--text-light);
    }

    .trend-badge {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.25rem 0.5rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .trend-badge.up {
      background: rgba(0, 196, 159, 0.1);
      color: var(--success);
    }

    .trend-badge.down {
      background: rgba(239, 68, 68, 0.1);
      color: var(--danger);
    }

    .stat-content {
      margin-top: 1rem;
    }

    .stat-value {
      font-size: 2rem;
      font-weight: 800;
      margin-bottom: 0.5rem;
    }

    .stat-value.positive {
      color: var(--success);
    }

    .stat-value.negative {
      color: var(--danger);
    }

    .loading-value {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 60px;
    }

    .trend-label {
      font-size: 0.85rem;
      color: var(--text-light);
    }

    .daily-stats {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-top: 1rem;
      font-size: 0.85rem;
    }

    .budget-progress-section {
      background: var(--surface);
      border-radius: var(--radius);
      padding: 1.5rem;
      margin-bottom: 2rem;
      border: 1px solid var(--border);
    }

    .progress-header {
      margin-bottom: 1.5rem;
    }

    .progress-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .progress-title h3 {
      font-size: 1.25rem;
      font-weight: 700;
    }

    .progress-percentage {
      text-align: right;
    }

    .percentage-value {
      display: block;
      font-size: 2rem;
      font-weight: 800;
      background: linear-gradient(135deg, var(--primary), var(--success));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .percentage-label {
      display: block;
      font-size: 0.9rem;
      color: var(--text-light);
    }

    .progress-scale {
      display: flex;
      justify-content: space-between;
      color: var(--text-light);
      font-size: 0.8rem;
      margin-top: 0.5rem;
    }

    .progress-container {
      margin: 1rem 0;
    }

    .progress-bar-container {
      margin-bottom: 1rem;
    }

    .progress-bar-label {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
      font-size: 0.9rem;
    }

    .progress-bar-label .percentage {
      font-weight: 600;
    }

    .progress-bar-track {
      height: 16px;
      background: var(--border);
      border-radius: 8px;
      overflow: hidden;
      position: relative;
    }

    .progress-bar-fill {
      height: 100%;
      border-radius: 8px;
      position: relative;
      transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .overflow-indicator {
      position: absolute;
      right: -40px;
      top: 50%;
      transform: translateY(-50%);
      background: var(--danger);
      color: white;
      padding: 0.125rem 0.5rem;
      border-radius: 12px;
      font-size: 0.7rem;
      font-weight: 600;
    }

    .progress-markers {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
    }

    .marker {
      position: absolute;
      top: 0;
      width: 2px;
      height: 100%;
      background: rgba(0, 0, 0, 0.1);
    }

    .marker.warning {
      background: var(--warning);
    }

    .marker.danger {
      background: var(--danger);
    }

    .alert-message {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      border-radius: var(--radius-sm);
      margin-top: 1.5rem;
      animation: slideIn 0.3s ease;
    }

    .alert-message.success {
      background: rgba(0, 196, 159, 0.1);
      border: 1px solid rgba(0, 196, 159, 0.2);
    }

    .alert-message.warning {
      background: rgba(255, 187, 40, 0.1);
      border: 1px solid rgba(255, 187, 40, 0.2);
    }

    .alert-message.danger {
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.2);
    }

    .alert-message.info {
      background: rgba(59, 130, 246, 0.1);
      border: 1px solid rgba(59, 130, 246, 0.2);
    }

    .alert-icon {
      flex-shrink: 0;
    }

    .alert-content {
      flex: 1;
    }

    .alert-content strong {
      display: block;
      margin-bottom: 0.25rem;
    }

    .alert-content p {
      font-size: 0.9rem;
      color: var(--text-light);
      margin: 0;
    }

    .alert-action {
      padding: 0.5rem 1rem;
      background: var(--background);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-size: 0.85rem;
      font-weight: 600;
      transition: var(--transition);
    }

    .alert-action:hover {
      background: var(--primary);
      color: white;
      border-color: var(--primary);
    }

    .overspent-categories-section,
    .annual-projection-section {
      background: var(--surface);
      border-radius: var(--radius);
      padding: 1.5rem;
      margin-bottom: 2rem;
      border: 1px solid var(--border);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      cursor: pointer;
    }

    .section-header h3 {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.25rem;
      font-weight: 700;
      margin: 0;
    }

    .section-count {
      background: var(--primary-light);
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 600;
    }

    .categories-list {
      display: grid;
      gap: 1rem;
    }

    .category-item {
      background: var(--background);
      border-radius: var(--radius-sm);
      padding: 1rem;
      border: 1px solid var(--border);
    }

    .category-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .category-name {
      font-weight: 600;
    }

    .category-percentage {
      font-weight: 700;
    }

    .category-percentage.danger {
      color: var(--danger);
    }

    .category-progress {
      height: 8px;
      background: var(--border);
      border-radius: 4px;
      overflow: hidden;
      margin-bottom: 1rem;
    }

    .category-progress-fill {
      height: 100%;
      border-radius: 4px;
      position: relative;
      transition: width 0.6s ease;
    }

    .bar-percentage {
      position: absolute;
      right: 0.5rem;
      top: 50%;
      transform: translateY(-50%);
      color: white;
      font-size: 0.7rem;
      font-weight: 600;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    }

    .category-details {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 0.75rem;
      font-size: 0.85rem;
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
    }

    .detail-label {
      color: var(--text-light);
    }

    .detail-value {
      font-weight: 600;
    }

    .detail-value.danger {
      color: var(--danger);
    }

    .projection-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    .projection-card {
      background: var(--background);
      border-radius: var(--radius-sm);
      padding: 1rem;
      border: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: var(--transition);
    }

    .projection-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow);
    }

    .projection-card.highlight {
      background: linear-gradient(135deg, rgba(0, 191, 255, 0.1), rgba(0, 196, 159, 0.1));
      border-color: var(--primary);
    }

    .projection-icon {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .projection-content {
      flex: 1;
    }

    .projection-label {
      display: block;
      font-size: 0.8rem;
      color: var(--text-light);
      margin-bottom: 0.25rem;
    }

    .projection-value {
      display: block;
      font-size: 1.25rem;
      font-weight: 700;
    }

    .additional-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    @media (max-width: 768px) {
      .budget-header {
        flex-direction: column;
      }
      
      .header-actions {
        width: 100%;
        justify-content: space-between;
      }
      
      .budget-stats-grid,
      .projection-cards,
      .additional-stats {
        grid-template-columns: 1fr;
      }
      
      .current-period {
        min-width: 140px;
      }
    }

    .section-toggle {
      background: none;
      border: none;
      cursor: pointer;
      color: var(--text-light);
      transition: var(--transition);
    }

    .section-toggle:hover {
      color: var(--text);
    }

    .section-content {
      animation: slideIn 0.3s ease;
    }

    .budget-source {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      background: rgba(0, 191, 255, 0.1);
      color: var(--primary);
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
      margin-top: 0.5rem;
    }

    .visiblity-toggle {
      background: none;
      border: none;
      cursor: pointer;
      color: var(--text-light);
      margin-left: 1rem;
    }

    .saving-opportunity {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 1rem;
      padding: 0.75rem;
      background: linear-gradient(135deg, rgba(0, 196, 159, 0.1), rgba(0, 196, 159, 0.05));
      border-radius: var(--radius-sm);
      border: 1px solid rgba(0, 196, 159, 0.2);
    }

    .saving-icon {
      color: var(--success);
    }

    .saving-text {
      flex: 1;
      font-size: 0.9rem;
    }

    .saving-text strong {
      color: var(--success);
    }

    .empty-state {
      text-align: center;
      padding: 3rem 1rem;
      color: var(--text-light);
    }

    .empty-state svg {
      margin-bottom: 1rem;
      opacity: 0.3;
    }
  `

  return (
    <>
      <style>{styles}</style>
      
      <div className="budget-overview">
        {/* En-tête */}
        <div className="budget-header">
          <div className="header-left">
            <h2>Vue d'Ensemble Budgétaire</h2>
            <p className="header-subtitle">
              Suivez et gérez votre budget mensuel
              <button 
                className="visiblity-toggle"
                onClick={() => setShowDetails(!showDetails)}
                aria-label={showDetails ? "Masquer les détails" : "Afficher les détails"}
              >
                {showDetails ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </p>
          </div>
          
          <div className="header-actions">
            <div className="budget-period-selector">
              <button 
                className="period-nav prev"
                onClick={() => handleMonthChange('prev')}
                disabled={!availableMonths.some(m => 
                  m.year === (selectedMonth === 0 ? selectedYear - 1 : selectedYear) &&
                  m.month === (selectedMonth === 0 ? 11 : selectedMonth - 1)
                )}
                aria-label="Mois précédent"
              >
                <ArrowLeft size={16} />
              </button>
              
              <div className="current-period">
                <Calendar size={16} />
                <span>{getMonthName(selectedMonth)}</span>
              </div>
              
              <button 
                className="period-nav next"
                onClick={() => handleMonthChange('next')}
                disabled={
                  selectedYear > new Date().getFullYear() ||
                  (selectedYear === new Date().getFullYear() && selectedMonth >= new Date().getMonth())
                }
                aria-label="Mois suivant"
              >
                <ArrowRight size={16} />
              </button>
            </div>
            
            <button 
              className={`settings-btn ${showBudgetSettings ? 'active' : ''}`}
              onClick={() => setShowBudgetSettings(!showBudgetSettings)}
              aria-label="Paramètres du budget"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>

        {/* Section des paramètres du budget */}
        {showBudgetSettings && (
          <div className="budget-settings-panel">
            <div className="settings-header">
              <h4>Configuration du Budget</h4>
              <button 
                className="close-settings"
                onClick={() => setShowBudgetSettings(false)}
                aria-label="Fermer"
              >
                <X size={20} />
              </button>
            </div>
            <div className="settings-content">
              <div className="setting-group">
                <label>Budget personnalisé pour {getMonthName(selectedMonth)}</label>
                <div className="budget-input-group">
                  <input
                    type="number"
                    value={customBudget || ''}
                    onChange={(e) => setCustomBudget(Number(e.target.value) || 0)}
                    className="custom-budget-input"
                    placeholder="Entrez un montant"
                    min="0"
                    step="1000"
                  />
                  <span className="currency">FCFA</span>
                </div>
              </div>
              <div className="setting-group">
                <label>Recommandation intelligente</label>
                <div className="recommendation-card">
                  <div className="recommendation-info">
                    <Sparkles size={20} color="#00BFFF" />
                    <div>
                      <strong>{formatFCFA(budgetRecommendation)}</strong>
                      <small>Basé sur vos habitudes de dépenses</small>
                    </div>
                  </div>
                  <button 
                    onClick={applyRecommendation}
                    className="apply-recommendation-btn"
                  >
                    Appliquer
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Grille des statistiques */}
        {showDetails && (
          <div className="budget-stats-grid">
            <StatCard
              title="Budget Cible"
              subtitle="Objectif mensuel"
              value={formatFCFA(budgetData.targetBudget)}
              icon={<Target size={24} />}
              loading={loading}
              color="target"
              onClick={() => setShowBudgetSettings(true)}
            />
            
            <StatCard
              title="Dépenses du Mois"
              subtitle={`${budgetData.daysPassed} sur ${budgetData.daysInMonth} jours`}
              value={formatFCFA(budgetData.currentMonthExpenses)}
              icon={<Euro size={24} />}
              trend={{
                value: budgetData.trend,
                label: "vs mois précédent"
              }}
              loading={loading}
              color="current"
            />
            
            <StatCard
              title="Budget Restant"
              subtitle={
                budgetData.daysLeft > 0 
                  ? `${budgetData.daysLeft} jours restants` 
                  : 'Fin du mois'
              }
              value={formatFCFA(budgetData.remainingBudget)}
              icon={budgetData.isOverBudget ? <AlertCircle size={24} /> : <CheckCircle size={24} />}
              loading={loading}
              color="remaining"
            />
          </div>
        )}

        {/* Barre de progression */}
        {showDetails && (
          <div className="budget-progress-section">
            <div className="progress-header">
              <div className="progress-title">
                <h3>Utilisation du Budget</h3>
                <div className="progress-percentage">
                  <span className="percentage-value">
                    {Math.min(budgetData.percentage, 100).toFixed(1)}%
                  </span>
                  <span className="percentage-label">
                    {formatFCFA(budgetData.currentMonthExpenses)} / {formatFCFA(budgetData.targetBudget)}
                  </span>
                </div>
              </div>
              
              <div className="progress-scale">
                <span>0%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
                <span>125%</span>
              </div>
            </div>
            
            <ProgressBar
              percentage={budgetData.percentage}
              color={getProgressColor(budgetData.percentage)}
              label="Progression du budget"
              animated={!loading}
            />

            {/* Alertes */}
            <AlertMessage {...getBudgetAlert} />

            {/* Opportunité d'économies */}
            {budgetData.savingOpportunity > 0 && budgetData.percentage < 90 && (
              <div className="saving-opportunity">
                <Sparkles size={20} className="saving-icon" />
                <div className="saving-text">
                  <strong>Opportunité d'économies :</strong> Vous pourriez économiser jusqu'à {formatFCFA(budgetData.savingOpportunity)} 
                  ce mois-ci en réduisant vos dépenses principales de 10%.
                </div>
              </div>
            )}
          </div>
        )}

        {/* Section des catégories dépassées */}
        {budgetData.overspentCategories.length > 0 && showDetails && (
          <div className="overspent-categories-section">
            <div 
              className="section-header"
              onClick={() => toggleSection('categories')}
            >
              <h3>
                <AlertCircle size={20} />
                Catégories dépassées
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span className="section-count">
                  {budgetData.overspentCategories.length} catégorie(s)
                </span>
                <button 
                  className="section-toggle"
                  aria-label={expandedSections.categories ? "Réduire" : "Développer"}
                >
                  {expandedSections.categories ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>
            </div>
            
            {expandedSections.categories && (
              <div className="section-content">
                <div className="categories-list">
                  {budgetData.overspentCategories.map((cat, index) => (
                    <div key={index} className="category-item">
                      <div className="category-header">
                        <span className="category-name">{cat.category}</span>
                        <span className="category-percentage danger">
                          {cat.percentage.toFixed(1)}%
                        </span>
                      </div>
                      <div className="category-progress">
                        <div 
                          className="category-progress-fill"
                          style={{ 
                            width: `${Math.min(cat.percentage, 150)}%`,
                            background: `linear-gradient(90deg, #FF8042, #ef4444)`
                          }}
                        >
                          <span className="bar-percentage">
                            {cat.percentage.toFixed(0)}%
                          </span>
                        </div>
                      </div>
                      <div className="category-details">
                        <div className="detail-item">
                          <span className="detail-label">Dépensé:</span>
                          <span className="detail-value">{formatFCFA(cat.spent)}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Budget:</span>
                          <span className="detail-value">{formatFCFA(cat.budget)}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Dépassement:</span>
                          <span className="detail-value danger">
                            {formatFCFA(cat.overspentAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Projection annuelle */}
        {showDetails && (
          <div className="annual-projection-section">
            <div 
              className="section-header"
              onClick={() => toggleSection('projections')}
            >
              <div className="header-left">
                <h3>
                  <PieChart size={20} />
                  Projection Annuelle
                </h3>
                <span className="section-subtitle">
                  Estimations basées sur vos dépenses actuelles
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span className="projection-year">{selectedYear}</span>
                <button 
                  className="section-toggle"
                  aria-label={expandedSections.projections ? "Réduire" : "Développer"}
                >
                  {expandedSections.projections ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>
            </div>
            
            {expandedSections.projections && (
              <div className="section-content">
                <div className="projection-cards">
                  <div className="projection-card">
                    <div className="projection-icon">
                      <DollarSign size={24} />
                    </div>
                    <div className="projection-content">
                      <span className="projection-label">Dépenses actuelles</span>
                      <span className="projection-value">
                        {formatFCFA(budgetData.currentMonthExpenses)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="projection-card">
                    <div className="projection-icon">
                      <TrendingUpIcon size={24} />
                    </div>
                    <div className="projection-content">
                      <span className="projection-label">Projection annuelle</span>
                      <span className="projection-value">
                        {formatFCFA(budgetData.projectedAnnualExpense)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="projection-card highlight">
                    <div className="projection-icon">
                      <Target size={24} />
                    </div>
                    <div className="projection-content">
                      <span className="projection-label">Budget annuel recommandé</span>
                      <span className="projection-value">
                        {formatFCFA(budgetRecommendation * 12)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Statistiques supplémentaires */}
        {showDetails && (
          <div className="additional-stats">
            <StatCard
              title="Dépense moyenne"
              subtitle="Sur les 6 derniers mois"
              value={formatFCFA(budgetData.averageMonthlyExpense)}
              icon={<BarChart3 size={20} />}
              loading={loading}
            />
            
            <StatCard
              title="Taux quotidien"
              subtitle="Moyenne par jour"
              value={formatFCFA(budgetData.dailyAverage)}
              icon={<Clock size={20} />}
              loading={loading}
            />
            
            <StatCard
              title="Transactions"
              subtitle={`${budgetData.transactionCount} opérations`}
              value={formatFCFA(budgetData.avgTransactionAmount)}
              icon={<Wallet size={20} />}
              loading={loading}
            />
            
            <StatCard
              title="Tendance"
              subtitle="Variation mensuelle"
              value={`${budgetData.trend.toFixed(1)}%`}
              icon={budgetData.trend > 0 ? <TrendingUpIcon size={20} /> : <TrendingDownIcon size={20} />}
              loading={loading}
            />
          </div>
        )}

        {/* État vide */}
        {!loading && transactions.length === 0 && (
          <div className="empty-state">
            <BarChart3 size={48} />
            <h3>Aucune donnée disponible</h3>
            <p>Commencez à ajouter des transactions pour voir vos statistiques budgétaires</p>
          </div>
        )}
      </div>
    </>
  )
}

export default memo(BudgetOverview)