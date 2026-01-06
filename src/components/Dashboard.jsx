// src/components/Dashboard.jsx
import React, { useMemo, useState, useEffect, useCallback } from 'react'
import { 
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts'
import { motion, AnimatePresence } from 'framer-motion'
import './Dashboard.css'

// Configuration des couleurs
const COLORS = [
  '#00C9FF', '#92FE9D', '#FF416C', '#FF4B2B', '#7F00FF',
  '#36D1DC', '#5B86E5', '#8E2DE2', '#4A00E0', '#00B4DB',
  '#A6C1EE', '#F46B45', '#5D26C1', '#FAD961', '#FF6B6B'
]

// Composant Skeleton Loading
const Skeleton = ({ type = 'card' }) => {
  if (type === 'card') {
    return (
      <div className="skeleton-card">
        <div className="skeleton-header"></div>
        <div className="skeleton-content"></div>
      </div>
    )
  }
  return <div className="skeleton"></div>
}

// Icônes SVG améliorées avec animations
const IconTrash = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <motion.path
      d="M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.5 }}
    />
  </svg>
)

const IconTrendingUp = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <motion.path
      d="m3 17 9-9 4 4 7-7"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    />
    <motion.path
      d="M21 12v9H3v-9"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    />
  </svg>
)

const IconTrendingDown = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <motion.path
      d="m3 7 9 9 4-4 7 7"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    />
    <motion.path
      d="M21 12V3H3v9"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    />
  </svg>
)

const IconWallet = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <motion.path
      d="M21 12V7H5a2 2 0 0 1 0-4h14v4"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.5 }}
    />
    <motion.path
      d="M3 5v14a2 2 0 0 0 2 2h16v-5"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    />
    <motion.path
      d="M18 12a2 2 0 0 0 0 4h4v-4Z"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    />
  </svg>
)

const IconCalendar = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
)

const IconPieChart = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>
    <path d="M22 12A10 10 0 0 0 12 2v10z"/>
  </svg>
)

const IconRefresh = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M23 4v6h-6"/>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
)

const IconDownload = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
)

// Fonction de formatage FCFA améliorée
const formatFCFA = (amount, compact = false) => {
  if (compact && amount >= 1000000) {
    return `${(amount / 1000000).toFixed(1)}M FCFA`
  }
  if (compact && amount >= 1000) {
    return `${(amount / 1000).toFixed(1)}K FCFA`
  }
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const Dashboard = ({ transactions, onDeleteTransaction }) => {
  const [timeRange, setTimeRange] = useState('6months') 
  const [isMobile, setIsMobile] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [chartType, setChartType] = useState('area') 
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [viewMode, setViewMode] = useState('overview') 
  
  // Détection de la taille d'écran
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => window.removeEventListener('resize', checkScreenSize)
  }, [])

  // Simuler le chargement lors du changement de période
  useEffect(() => {
    setIsLoading(true)
    const timer = setTimeout(() => setIsLoading(false), 300)
    return () => clearTimeout(timer)
  }, [timeRange])

  // Filtrage des transactions par période
  const filteredTransactions = useMemo(() => {
    const now = new Date()
    let cutoffDate = new Date()
    
    switch(timeRange) {
      case '3months':
        cutoffDate.setMonth(now.getMonth() - 3)
        break
      case '6months':
        cutoffDate.setMonth(now.getMonth() - 6)
        break
      case '1year':
        cutoffDate.setFullYear(now.getFullYear() - 1)
        break
      default:
        cutoffDate = null // Toutes les dates
    }
    
    return cutoffDate 
      ? transactions.filter(t => new Date(t.created_at) >= cutoffDate)
      : transactions
  }, [transactions, timeRange])

  // Données pour les graphiques principaux
  const chartData = useMemo(() => {
    const monthlyData = {}
    
    filteredTransactions.forEach(transaction => {
      const date = new Date(transaction.created_at)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const monthName = date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' })
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          name: monthName,
          revenus: 0,
          depenses: 0,
          solde: 0,
          month: date.getMonth() + 1,
          year: date.getFullYear(),
          transactions: 0
        }
      }
      
      if (transaction.type === 'revenu') {
        monthlyData[monthKey].revenus += transaction.amount
        monthlyData[monthKey].solde += transaction.amount
      } else {
        monthlyData[monthKey].depenses += transaction.amount
        monthlyData[monthKey].solde -= transaction.amount
      }
      monthlyData[monthKey].transactions += 1
    })
    
    // Trier par date et limiter à 12 mois maximum
    const sortedData = Object.values(monthlyData)
      .sort((a, b) => a.year === b.year ? a.month - b.month : a.year - b.year)
      .slice(-12)
    
    return sortedData
  }, [filteredTransactions])

  // Données pour le diagramme circulaire par catégorie
  const categoryData = useMemo(() => {
    const categories = {}
    
    const depenses = filteredTransactions.filter(t => t.type === 'depense')
    
    depenses.forEach(transaction => {
      if (!categories[transaction.category]) {
        categories[transaction.category] = {
          name: transaction.category,
          value: 0,
          count: 0,
          transactions: [],
          avgAmount: 0
        }
      }
      categories[transaction.category].value += transaction.amount
      categories[transaction.category].count += 1
      categories[transaction.category].transactions.push(transaction)
    })
    
    const totalDepenses = depenses.reduce((sum, t) => sum + t.amount, 0)
    
    // Calculer la moyenne par catégorie
    Object.values(categories).forEach(cat => {
      cat.avgAmount = cat.count > 0 ? cat.value / cat.count : 0
    })
    
    return Object.values(categories)
      .sort((a, b) => b.value - a.value)
      .map((cat, index) => ({
        ...cat,
        color: COLORS[index % COLORS.length],
        percentage: totalDepenses > 0 ? (cat.value / totalDepenses) * 100 : 0,
        fill: `url(#gradient-${index})`
      }))
  }, [filteredTransactions])

  // Données pour le graphique radar des catégories
  const radarData = useMemo(() => {
    return categoryData.slice(0, 6).map(cat => ({
      subject: cat.name,
      A: cat.percentage,
      fullMark: 100
    }))
  }, [categoryData])

  // Statistiques globales avec plus de détails
  const stats = useMemo(() => {
    const revenus = filteredTransactions.filter(t => t.type === 'revenu')
    const depenses = filteredTransactions.filter(t => t.type === 'depense')
    
    const totalRevenus = revenus.reduce((sum, t) => sum + t.amount, 0)
    const totalDepenses = depenses.reduce((sum, t) => sum + t.amount, 0)
    const solde = totalRevenus - totalDepenses
    
    const revenuMoyen = revenus.length > 0 ? totalRevenus / revenus.length : 0
    const depenseMoyenne = depenses.length > 0 ? totalDepenses / depenses.length : 0
    
    const lastMonthData = chartData[chartData.length - 1] || {}
    const previousMonthData = chartData[chartData.length - 2] || {}
    
    const revenusTrend = lastMonthData.revenus && previousMonthData.revenus
      ? ((lastMonthData.revenus - previousMonthData.revenus) / previousMonthData.revenus) * 100
      : 0
    
    const depensesTrend = lastMonthData.depenses && previousMonthData.depenses
      ? ((lastMonthData.depenses - previousMonthData.depenses) / previousMonthData.depenses) * 100
      : 0
    
    // Trouver la catégorie de dépense la plus élevée
    const topCategory = categoryData.length > 0 ? categoryData[0] : null
    
    return {
      totalRevenus,
      totalDepenses,
      solde,
      revenuMoyen,
      depenseMoyenne,
      topCategory,
      revenusTrend,
      depensesTrend,
      totalTransactions: filteredTransactions.length,
      avgTransactionsPerDay: filteredTransactions.length / (filteredTransactions.length > 0 ? 30 : 1)
    }
  }, [filteredTransactions, categoryData, chartData])

  // Transactions récentes avec animations
  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 6)
  }, [transactions])

  // Export des données
  const handleExportData = useCallback(() => {
    const exportData = {
      stats,
      chartData,
      categoryData,
      recentTransactions,
      exportDate: new Date().toISOString()
    }
    
    const dataStr = JSON.stringify(exportData, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = `dashboard-export-${new Date().toISOString().split('T')[0]}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }, [stats, chartData, categoryData, recentTransactions])

  // Tooltip personnalisé pour les graphiques
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <motion.div 
          className="custom-tooltip"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="tooltip-header">
            <IconCalendar />
            <strong>{label}</strong>
            <span className="tooltip-subtitle">
              {payload[0]?.payload?.transactions || 0} transactions
            </span>
          </div>
          <div className="tooltip-content">
            {payload.map((entry, index) => (
              <motion.div 
                key={index} 
                className="tooltip-item"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div 
                  className="tooltip-color" 
                  style={{ backgroundColor: entry.color }}
                />
                <span className="tooltip-label">{entry.name}:</span>
                <span className="tooltip-value">{formatFCFA(entry.value)}</span>
              </motion.div>
            ))}
            <div className="tooltip-divider"></div>
            <div className="tooltip-summary">
              <span>Solde du mois:</span>
              <span className={payload[0]?.payload?.solde >= 0 ? 'positive' : 'negative'}>
                {formatFCFA(payload[0]?.payload?.solde || 0)}
              </span>
            </div>
          </div>
        </motion.div>
      )
    }
    return null
  }

  // Composant de légende personnalisée pour le graphique circulaire
  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <motion.div 
          className="pie-tooltip"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <div className="pie-tooltip-header">
            <IconPieChart />
            <strong>{data.name}</strong>
            <div className="category-color-circle" style={{ backgroundColor: data.color }} />
          </div>
          <div className="pie-tooltip-content">
            <div className="pie-tooltip-item">
              <span>Total dépensé:</span>
              <span className="amount">{formatFCFA(data.value)}</span>
            </div>
            <div className="pie-tooltip-item">
              <span>Pourcentage:</span>
              <span className="percentage">{data.percentage.toFixed(1)}%</span>
            </div>
            <div className="pie-tooltip-item">
              <span>Transactions:</span>
              <span className="count">{data.count}</span>
            </div>
            <div className="pie-tooltip-item">
              <span>Moyenne par transaction:</span>
              <span>{formatFCFA(data.avgAmount)}</span>
            </div>
          </div>
        </motion.div>
      )
    }
    return null
  }

  // Composant de rendu conditionnel avec animations
  const ChartRenderer = () => {
    if (chartType === 'area') {
      return (
        <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <defs>
            <linearGradient id="revenusGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00C9FF" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#00C9FF" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="depensesGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#FF416C" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#FF416C" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis 
            dataKey="name" 
            tick={{ fill: '#666', fontSize: 12, fontWeight: 500 }}
            axisLine={{ stroke: '#e5e7eb' }}
            tickLine={false}
          />
          <YAxis 
            tickFormatter={(value) => `${formatFCFA(value, true).replace('FCFA', '')}`}
            tick={{ fill: '#666', fontSize: 12 }}
            axisLine={{ stroke: '#e5e7eb' }}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area 
            type="monotone" 
            dataKey="revenus" 
            name="Revenus"
            stroke="#00C9FF" 
            fill="url(#revenusGradient)" 
            strokeWidth={3}
            dot={{ stroke: '#00C9FF', strokeWidth: 2, r: 4, fill: '#fff' }}
            activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2, fill: '#00C9FF' }}
          />
          <Area 
            type="monotone" 
            dataKey="depenses" 
            name="Dépenses"
            stroke="#FF416C" 
            fill="url(#depensesGradient)" 
            strokeWidth={3}
            dot={{ stroke: '#FF416C', strokeWidth: 2, r: 4, fill: '#fff' }}
            activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2, fill: '#FF416C' }}
          />
          <Line 
            type="monotone" 
            dataKey="solde" 
            name="Solde"
            stroke="#00CED1" 
            strokeWidth={3}
            strokeDasharray="5 5"
            dot={{ stroke: '#00CED1', strokeWidth: 2, r: 4, fill: '#fff' }}
            activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2, fill: '#00CED1' }}
          />
        </AreaChart>
      )
    } else if (chartType === 'line') {
      return (
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="name" 
            tick={{ fill: '#666', fontSize: 12 }}
            axisLine={{ stroke: '#ddd' }}
          />
          <YAxis 
            tickFormatter={(value) => `${formatFCFA(value).replace('XOF', '')}`}
            tick={{ fill: '#666', fontSize: 12 }}
            axisLine={{ stroke: '#ddd' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line 
            type="monotone" 
            dataKey="revenus" 
            name="Revenus"
            stroke="#00C9FF" 
            strokeWidth={3}
            dot={{ stroke: '#00C9FF', strokeWidth: 2, r: 4 }}
          />
          <Line 
            type="monotone" 
            dataKey="depenses" 
            name="Dépenses"
            stroke="#FF416C" 
            strokeWidth={3}
            dot={{ stroke: '#FF416C', strokeWidth: 2, r: 4 }}
          />
        </LineChart>
      )
    } else {
      return (
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="name" 
            tick={{ fill: '#666', fontSize: 12 }}
            axisLine={{ stroke: '#ddd' }}
          />
          <YAxis 
            tickFormatter={(value) => `${formatFCFA(value).replace('Fcfa', '')}`}
            tick={{ fill: '#666', fontSize: 12 }}
            axisLine={{ stroke: '#ddd' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="revenus" name="Revenus" fill="#00C9FF" radius={[4, 4, 0, 0]} />
          <Bar dataKey="depenses" name="Dépenses" fill="#FF416C" radius={[4, 4, 0, 0]} />
        </BarChart>
      )
    }
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  }

  return (
    <motion.div 
      className="dashboard"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* En-tête avec statistiques */}
      <motion.div className="dashboard-header" variants={itemVariants}>
        <div className="header-top">
          <div className="header-left">
            <h2>Tableau de Bord Financier</h2>
            <p className="header-subtitle">Analyse complète de vos finances personnelles</p>
          </div>
          <div className="header-actions">
            <div className="time-range-selector">
              <select 
                value={timeRange} 
                onChange={(e) => setTimeRange(e.target.value)}
                className="time-range-select"
                disabled={isLoading}
              >
                <option value="3months">3 derniers mois</option>
                <option value="6months">6 derniers mois</option>
                <option value="1year">Cette année</option>
                <option value="all">Tout le temps</option>
              </select>
              {isLoading && <span className="loading-dots">⏳</span>}
            </div>
            <button 
              className="export-btn"
              onClick={handleExportData}
              title="Exporter les données"
            >
              <IconDownload /> Exporter
            </button>
          </div>
        </div>
        
        <motion.div 
          className="stats-cards"
          variants={containerVariants}
        >
          <motion.div className="stat-card income" variants={itemVariants}>
            <div className="stat-icon">
              <IconTrendingUp />
            </div>
            <div className="stat-content">
              <h3>Revenus Totaux</h3>
              <p className="stat-amount">{formatFCFA(stats.totalRevenus)}</p>
              <div className="stat-trend">
                {stats.revenusTrend !== 0 && (
                  <span className={`trend-indicator ${stats.revenusTrend > 0 ? 'up' : 'down'}`}>
                    {stats.revenusTrend > 0 ? '↗' : '↘'} {Math.abs(stats.revenusTrend).toFixed(1)}%
                  </span>
                )}
              </div>
              <div className="stat-details">
                <span className="stat-detail">
                    {filteredTransactions.filter(t => t.type === 'revenu').length} transactions
                </span>
                <span className="stat-detail">
                    Moyenne: {formatFCFA(stats.revenuMoyen)}
                </span>
              </div>
            </div>
            <div className="stat-decoration"></div>
          </motion.div>
          
          <motion.div className="stat-card expense" variants={itemVariants}>
            <div className="stat-icon">
              <IconTrendingDown />
            </div>
            <div className="stat-content">
              <h3>Dépenses Totales</h3>
              <p className="stat-amount">{formatFCFA(stats.totalDepenses)}</p>
              <div className="stat-trend">
                {stats.depensesTrend !== 0 && (
                  <span className={`trend-indicator ${stats.depensesTrend < 0 ? 'up' : 'down'}`}>
                    {stats.depensesTrend < 0 ? '↗' : '↘'} {Math.abs(stats.depensesTrend).toFixed(1)}%
                  </span>
                )}
              </div>
              <div className="stat-details">
                <span className="stat-detail">
                    {filteredTransactions.filter(t => t.type === 'depense').length} transactions
                </span>
                <span className="stat-detail">
                    Moyenne: {formatFCFA(stats.depenseMoyenne)}
                </span>
              </div>
            </div>
            <div className="stat-decoration"></div>
          </motion.div>
          
          <motion.div className="stat-card balance" variants={itemVariants}>
            <div className="stat-icon">
              <IconWallet />
            </div>
            <div className="stat-content">
              <h3>Solde Actuel</h3>
              <p className={`stat-amount ${stats.solde >= 0 ? 'positive' : 'negative'}`}>
                {formatFCFA(stats.solde)}
              </p>
              <div className="stat-details">
                {stats.topCategory && (
                  <span className="stat-detail">
                      Top dépense: {stats.topCategory.name}
                  </span>
                )}
                <span className="stat-detail">
                    {stats.totalTransactions} transactions totales
                </span>
              </div>
              <div className="balance-indicator">
                <div 
                  className="balance-bar" 
                  style={{
                    width: `${stats.totalRevenus > 0 ? (stats.totalDepenses / stats.totalRevenus) * 100 : 0}%`
                  }}
                >
                  <span className="balance-percentage">
                    {stats.totalRevenus > 0 ? ((stats.totalDepenses / stats.totalRevenus) * 100).toFixed(0) : 0}%
                  </span>
                </div>
              </div>
            </div>
            <div className="stat-decoration"></div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Sélecteur de type de graphique */}
      <motion.div className="chart-type-selector" variants={itemVariants}>
        <div className="chart-type-buttons">
          <button 
            className={`chart-type-btn ${chartType === 'area' ? 'active' : ''}`}
            onClick={() => setChartType('area')}
          >
              Surface
          </button>
          <button 
            className={`chart-type-btn ${chartType === 'line' ? 'active' : ''}`}
            onClick={() => setChartType('line')}
          >
              Lignes
          </button>
          <button 
            className={`chart-type-btn ${chartType === 'bar' ? 'active' : ''}`}
            onClick={() => setChartType('bar')}
          >
              Barres
          </button>
        </div>
        <div className="view-mode-toggle">
          <button 
            className={`view-mode-btn ${viewMode === 'overview' ? 'active' : ''}`}
            onClick={() => setViewMode('overview')}
          >
            Vue d'ensemble
          </button>
          <button 
            className={`view-mode-btn ${viewMode === 'detailed' ? 'active' : ''}`}
            onClick={() => setViewMode('detailed')}
          >
            Vue détaillée
          </button>
        </div>
      </motion.div>

      {/* Grille des graphiques */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div 
            className="loading-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Skeleton type="card" />
            <Skeleton type="card" />
            <Skeleton type="card" />
          </motion.div>
        ) : (
          <motion.div 
            className={`charts-grid ${isMobile ? 'mobile' : ''}`}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            key="charts"
          >
            <motion.div className="chart-card full-width" variants={itemVariants}>
              <div className="chart-header">
                <h3> Évolution Financière Mensuelle</h3>
                <div className="chart-legend">
                  <div className="legend-item">
                    <span className="legend-color" style={{ backgroundColor: '#00C9FF' }}></span>
                    Revenus
                  </div>
                  <div className="legend-item">
                    <span className="legend-color" style={{ backgroundColor: '#FF416C' }}></span>
                    Dépenses
                  </div>
                  <div className="legend-item">
                    <span className="legend-color" style={{ backgroundColor: '#04FFD1' }}></span>
                    Solde
                  </div>
                </div>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={350}>
                  <ChartRenderer />
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div className="chart-card" variants={itemVariants}>
              <div className="chart-header">
                <h3> Répartition des Dépenses</h3>
                <button 
                  className="chart-refresh"
                  onClick={() => setSelectedCategory(null)}
                  title="Réinitialiser la sélection"
                >
                  <IconRefresh />
                </button>
              </div>
              <div className="chart-container pie-chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <defs>
                      {categoryData.map((entry, index) => (
                        <linearGradient key={index} id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={entry.color} stopOpacity={0.8}/>
                          <stop offset="100%" stopColor={entry.color} stopOpacity={0.4}/>
                        </linearGradient>
                      ))}
                    </defs>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => 
                        percentage > 5 ? `${percentage.toFixed(0)}%` : ''
                      }
                      outerRadius={isMobile ? 70 : 90}
                      innerRadius={isMobile ? 30 : 50}
                      paddingAngle={2}
                      dataKey="value"
                      onClick={(data) => setSelectedCategory(data.name)}
                      onMouseEnter={(data) => setSelectedCategory(data.name)}
                      onMouseLeave={() => !selectedCategory && setSelectedCategory(null)}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`}
                          fill={selectedCategory === entry.name ? entry.color : entry.fill}
                          stroke="#fff"
                          strokeWidth={selectedCategory === entry.name ? 3 : 2}
                          style={{
                            filter: selectedCategory && selectedCategory !== entry.name ? 'opacity(0.3)' : 'none',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                          }}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                {selectedCategory && (
                  <div className="selected-category-info">
                    <div className="category-dot" style={{ backgroundColor: categoryData.find(c => c.name === selectedCategory)?.color || '#000' }} />
                    <span className="category-name">{selectedCategory}</span>
                    <span className="category-value">
                      {formatFCFA(categoryData.find(c => c.name === selectedCategory)?.value || 0)}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div className="chart-card" variants={itemVariants}>
              <div className="chart-header">
                <h3> Top Dépenses par Catégorie</h3>
              </div>
              <div className="category-bars">
                {categoryData.slice(0, 6).map((cat, index) => {
                  const maxValue = Math.max(...categoryData.map(c => c.value), 1)
                  const percentage = (cat.value / maxValue) * 100
                  
                  return (
                    <motion.div 
                      key={index} 
                      className="category-bar-item"
                      whileHover={{ scale: 1.02, x: 5 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <div className="category-info">
                        <span className="category-name">
                          <div 
                            className="category-color" 
                            style={{ backgroundColor: cat.color }}
                          />
                          {cat.name}
                        </span>
                        <span className="category-amount">{formatFCFA(cat.value)}</span>
                      </div>
                      <div className="category-bar">
                        <motion.div 
                          className="category-bar-fill"
                          style={{
                            backgroundColor: cat.color,
                            backgroundImage: `linear-gradient(90deg, ${cat.color} 0%, ${cat.color}CC 100%)`
                          }}
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 1, delay: index * 0.1 }}
                        >
                          <span className="bar-percentage">{cat.percentage.toFixed(1)}%</span>
                        </motion.div>
                      </div>
                      <div className="category-stats">
                        <span className="category-count">
                          {cat.count} transaction{cat.count > 1 ? 's' : ''}
                        </span>
                        <span className="category-avg">
                          Moyenne: {formatFCFA(cat.avgAmount)}
                        </span>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>

            {viewMode === 'detailed' && (
              <motion.div className="chart-card" variants={itemVariants}>
                <div className="chart-header">
                  <h3> Analyse des Catégories</h3>
                </div>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={250}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#e5e7eb" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#666', fontSize: 11 }} />
                      <PolarRadiusAxis tick={{ fill: '#666', fontSize: 10 }} />
                      <Radar
                        name="Pourcentage"
                        dataKey="A"
                        stroke="#00C9FF"
                        fill="#00C9FF"
                        fillOpacity={0.3}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Section des transactions récentes */}
      <motion.div className="transactions-section" variants={itemVariants}>
        <div className="section-header">
          <div>
            <h3>Dernières Transactions</h3>
            <p className="section-subtitle">Vos 6 dernières transactions</p>
          </div>
          <span className="transactions-count">
            {transactions.length} transactions au total
          </span>
        </div>
        
        <AnimatePresence>
          {recentTransactions.length > 0 ? (
            <motion.div 
              className="transactions-list"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {recentTransactions.map((transaction, index) => (
                <motion.div 
                  key={transaction.id} 
                  className={`transaction ${transaction.type}`}
                  variants={itemVariants}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.01, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                >
                  <div className={`transaction-icon ${transaction.type}`}>
                    {transaction.type === 'revenu' ? (
                      <IconTrendingUp />
                    ) : (
                      <IconTrendingDown />
                    )}
                  </div>
                  <div className="transaction-info">
                    <div className="transaction-main">
                      <span className="transaction-description">
                        {transaction.description}
                      </span>
                      <span className={`transaction-amount ${transaction.type}`}>
                        {transaction.type === 'revenu' ? '↑' : '↓'} {formatFCFA(transaction.amount)}
                      </span>
                    </div>
                    <div className="transaction-details">
                      <span className="transaction-category">
                        <div 
                          className="category-dot" 
                          style={{ backgroundColor: transaction.color || '#00C9FF' }}
                        />
                        {transaction.category}
                      </span>
                      <span className="transaction-date">
                        {new Date(transaction.created_at).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                  <motion.button 
                    onClick={() => onDeleteTransaction(transaction.id)}
                    className="delete-btn"
                    title="Supprimer la transaction"
                    aria-label="Supprimer"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <IconTrash />
                  </motion.button>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              className="empty-state"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="empty-icon">
                <IconWallet />
              </div>
              <h4>Aucune transaction enregistrée</h4>
              <p>Commencez par ajouter votre première transaction pour voir les statistiques</p>
              <button className="empty-action">
                Ajouter une transaction
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Résumé rapide */}
      <motion.div className="quick-summary" variants={itemVariants}>
        <div className="summary-item">
          <span className="summary-label"> Économies mensuelles moyennes</span>
          <span className="summary-value">
            {formatFCFA(stats.solde / Math.max(chartData.length, 1))}
          </span>
        </div>
        <div className="summary-item">
          <span className="summary-label"> Transactions par jour</span>
          <span className="summary-value">
            {stats.avgTransactionsPerDay.toFixed(1)}
          </span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Taux d'épargne</span>
          <span className={`summary-value ${stats.solde >= 0 ? 'positive' : 'negative'}`}>
            {stats.totalRevenus > 0 ? ((stats.solde / stats.totalRevenus) * 100).toFixed(1) : 0}%
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default Dashboard