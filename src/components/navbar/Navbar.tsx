import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ShoppingBag, User, Menu, X, Search, LogOut } from 'lucide-react'
import { AurexivaLogo } from '@/components/common/AurexivaLogo'
import { useScroll } from '@/hooks/useScroll'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'
import { cn } from '@/utils/cn'

export const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const isScrolled = useScroll(10)
  const { user, profile, signOut } = useAuth()
  const { totalCount } = useCart()

  const handleLogout = async () => {
    await signOut()
    setIsMobileMenuOpen(false)
    navigate('/')
  }

  const categories = [
    { name: 'Home', path: '/' },
    { name: 'Footwear', path: '/products?category=footwear' },
    { name: 'Clothing', path: '/products?category=clothing' },
    { name: 'Electronics', path: '/products?category=electronics' },
    { name: 'Bags', path: '/products?category=bags' },
    { name: 'Bulk Order', path: '/bulk-order' },
    ...(profile?.is_admin ? [{ name: 'Admin Orders', path: '/admin/orders' }] : []),
  ]

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`)
      setIsMobileMenuOpen(false)
    }
  }

  // Parameter-aware active route checking so each category pill highlights correctly
  const isLinkActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/'
    }
    if (!path.startsWith('/products')) {
      return location.pathname === path
    }
    if (location.pathname === '/products') {
      const searchParams = new URLSearchParams(location.search)
      const category = searchParams.get('category')
      const targetParams = new URLSearchParams(path.split('?')[1] || '')
      const targetCategory = targetParams.get('category')
      return category === targetCategory
    }
    return false
  }

  return (
    <>
      {/* Floating pill navigation. The wrapper ignores pointer events so the
          page stays clickable around the pill. */}
      <header className="sticky top-0 z-50 w-full px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
        <div
          className={cn(
            'pointer-events-auto mx-auto flex h-[60px] max-w-[1180px] items-center justify-between gap-2 rounded-full bg-primary pl-4 pr-2 sm:gap-4 sm:pl-5 sm:pr-2.5 transition-all duration-300',
            isScrolled ? 'shadow-[0_18px_40px_-14px_rgba(22,19,14,0.55)]' : 'shadow-[0_8px_24px_-12px_rgba(22,19,14,0.35)]'
          )}
        >
          <Link to="/" className="inline-flex shrink-0 transition-opacity duration-300 hover:opacity-80">
            <AurexivaLogo iconClassName="h-7" textClassName="text-[14px]" />
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 rounded-full bg-white/[0.07] p-1">
            {categories.map((cat) => {
              const active = isLinkActive(cat.path)
              return (
                <Link
                  key={cat.name}
                  to={cat.path}
                  className={cn(
                    'rounded-full px-2 py-2 text-[11px] font-semibold uppercase tracking-normal xl:px-3 xl:text-[12px] xl:tracking-[0.08em] whitespace-nowrap select-none transition-all duration-300',
                    active ? 'bg-white text-primary' : 'text-white/65 hover:text-white'
                  )}
                >
                  {cat.name}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-1">
            <button
              onClick={() => navigate('/products')}
              className="hidden h-10 w-10 place-items-center rounded-full text-white/75 hover:bg-white/10 hover:text-white cursor-pointer sm:grid"
              aria-label="Search Catalog"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>

            <Link
              to={user ? '/profile' : '/login'}
              className="grid h-10 w-10 place-items-center rounded-full text-white/75 hover:bg-white/10 hover:text-white"
              aria-label={user ? 'Profile' : 'Sign In'}
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </Link>

            <Link
              to="/cart"
              className="relative ml-1 inline-flex h-10 items-center gap-2 rounded-full bg-sun pl-3.5 pr-4 text-[13px] font-bold text-primary hover:bg-white"
              aria-label="Cart"
            >
              <ShoppingBag className="h-[17px] w-[17px]" strokeWidth={2} />
              <span className="hidden sm:inline">Bag</span>
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold text-white">
                {totalCount > 9 ? '9+' : totalCount}
              </span>
            </Link>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="ml-1 grid h-10 w-10 place-items-center rounded-full text-white/85 hover:bg-white/10 lg:hidden cursor-pointer"
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer — rendered outside <header> so its fixed positioning is
          measured against the viewport, not the sticky header. */}
      {isMobileMenuOpen && (
        <div className="fixed inset-x-3 top-[84px] bottom-3 z-40 flex flex-col rounded-[32px] bg-primary p-6 shadow-2xl animate-fadeIn lg:hidden">
          <form onSubmit={handleSearchSubmit} className="relative w-full mb-8">
            <input
              type="text"
              placeholder="Search catalog..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-white/15 bg-white/5 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-sun"
            />
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-white/40" strokeWidth={1.75} />
          </form>

          <nav className="flex flex-col gap-2 text-left">
            <span className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-white/40 select-none">
              Browse
            </span>
            {categories.map((cat) => {
              const active = isLinkActive(cat.path)
              return (
                <Link
                  key={cat.name}
                  to={cat.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    'font-display text-3xl font-extrabold tracking-tight py-1 transition-colors duration-200',
                    active ? 'text-sun' : 'text-white/80 hover:text-white'
                  )}
                >
                  {cat.name}
                </Link>
              )
            })}
          </nav>

          <div className="mt-auto flex flex-col gap-3">
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full rounded-full bg-white py-3 text-center text-sm font-bold text-primary"
                >
                  My Account
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white/60 hover:text-white cursor-pointer"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.75} />
                  Log Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full rounded-full bg-white py-3 text-center text-sm font-bold text-primary"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  )
}
