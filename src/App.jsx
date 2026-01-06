// src/App.jsx
import React, { useState, useEffect } from 'react'
import { auth, db } from './lib/firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  deleteDoc, 
  doc 
} from 'firebase/firestore'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'
import TransactionForm from './components/TransactionForm'
import BudgetOverview from './components/BudgetOverview'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      if (user) {
        fetchTransactions(user.uid)
      } else {
        setTransactions([])
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const fetchTransactions = (userId) => {
    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    )

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const transactionsData = []
      querySnapshot.forEach((doc) => {
        transactionsData.push({ 
          id: doc.id, 
          ...doc.data() 
        })
      })
      setTransactions(transactionsData)
    })

    return unsubscribe
  }

  const addTransaction = async (transactionData) => {
    if (!user) return

    try {
      await addDoc(collection(db, 'transactions'), {
        ...transactionData,
        userId: user.uid,
        createdAt: new Date()
      })
    } catch (error) {
      console.error('Error adding transaction:', error)
    }
  }

  const deleteTransaction = async (id) => {
    try {
      await deleteDoc(doc(db, 'transactions', id))
    } catch (error) {
      console.error('Error deleting transaction:', error)
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!user) {
    return <Auth />
  }

  return (
    <div className="app">
      <header className="app-header">
     <div className="header-content">
  <div className="logo-title">
    <img src="/logo.png" alt="Budgar logo" className="logo" />
  </div>

  <button
    onClick={() => signOut(auth)}
    className="logout-btn"
  >
    Déconnexion
  </button>
</div>

      </header>

      <main className="app-main">
        <div className="grid-layout">
          <div className="sidebar">
            <TransactionForm onAddTransaction={addTransaction} />
            <BudgetOverview transactions={transactions} />
          </div>
          
          <div className="main-content">
            <Dashboard 
              transactions={transactions} 
              onDeleteTransaction={deleteTransaction}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

export default App