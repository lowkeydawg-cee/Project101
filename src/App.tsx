import { Component, type ReactNode } from 'react'
import { CartProvider } from '@/context/CartContext'
import { AuthProvider } from '@/context/AuthContext'
import { CartDrawer } from '@/components/CartDrawer'
import { Footer } from '@/components/Footer'
import { NavBar } from '@/components/NavBar'

import { Route, Switch } from 'wouter'
import { Analytics } from '@vercel/analytics/react'

import { Home } from '@/pages/Home'
import { Shop } from '@/pages/Shop'
import { ProductDetail } from '@/pages/ProductDetail'
import { CustomQuote } from '@/pages/CustomQuote'
import { Cart } from '@/pages/Cart'
import { About } from '@/pages/About'
import { Contact } from '@/pages/Contact'
import { NotFound } from '@/pages/NotFound'
import { AdminLogin } from '@/pages/Admin/Login'
import { AdminDashboard } from '@/pages/Admin/Dashboard'
import { RequireAuth } from '@/components/RequireAuth'
import { OrderStatus } from '@/pages/OrderStatus'
import { AdminOrders } from '@/pages/AdminOrders'
import { AdminMessages } from '@/pages/AdminMessages'
import Checkout from '@/pages/Checkout'
import { Privacy, Terms, Returns } from '@/pages/Legal'
import { Faq } from '@/pages/Faq'

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto max-w-2xl px-6 py-32 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-ink-dim">Something went wrong</p>
          <p className="mt-4 font-mono text-sm text-ink">{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="mt-8 border border-ink px-5 py-3 font-mono text-xs uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-void"
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function AdminDashboardRoute() {
  return (
    <RequireAuth>
      <AdminDashboard />
    </RequireAuth>
  )
}

export function App() {
  return (
    <ErrorBoundary>
    <AuthProvider>
      <CartProvider>
      <div className="sh-shell relative flex min-h-screen flex-col bg-void text-ink">
        <NavBar />

        <main className="flex-1">
          <Switch>
            <Route path="/order-status" component={OrderStatus} />

            {/* Home */}
            <Route path="/" component={Home} />

            {/* Storefront */}
            <Route path="/shop" component={Shop} />

            {/* Individual product */}
            <Route path="/shop/:slug" component={ProductDetail} />

            {/* Custom fabrication */}
            <Route path="/custom-quote" component={CustomQuote} />

            {/* Cart */}
            <Route path="/cart" component={Cart} />
            <Route path="/checkout" component={Checkout} />

            {/* Information */}
            <Route path="/about" component={About} />
            <Route path="/contact" component={Contact} />
            <Route path="/faq" component={Faq} />
            <Route path="/privacy" component={Privacy} />
            <Route path="/terms" component={Terms} />
            <Route path="/returns" component={Returns} />

            {/* Admin */}
            <Route path="/admin/login">
              <AdminLogin />
            </Route>
            <Route path="/admin">
              <AdminDashboardRoute />
            </Route>
            <Route path="/admin/orders">
              <RequireAuth>
                <AdminOrders />
              </RequireAuth>
            </Route>
            <Route path="/admin/messages">
              <RequireAuth>
                <AdminMessages />
              </RequireAuth>
            </Route>
            {/* 404 */}
            <Route component={NotFound} />

          </Switch>
        </main>

        <Footer />
        <CartDrawer />
        <Analytics />
      </div>
      </CartProvider>
    </AuthProvider>
    </ErrorBoundary>
  )
}