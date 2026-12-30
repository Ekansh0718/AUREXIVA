import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, Search, ShoppingBag, User } from 'lucide-react'
import { AurexivaLogo } from '@/components/common/AurexivaLogo'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { useScroll } from '@/hooks/useScroll'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'
import { cn } from '@/utils/cn'

const SearchForm: React.FC<{ className?: string; onDone?: () => void }> = ({ className, onDone }) => {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  return (
    <form
      role="search"
      className={cn('relative', className)}
      onSubmit={(e) => {
        e.preventDefault()
        if (!query.trim()) return
        navigate(`/products?search=${encodeURIComponent(query.trim())}`)
        setQuery('')
        onDone?.()
      }}
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search"
        aria-label="Search products"
        className="h-10 w-full rounded-full border border-transparent bg-tile pl-10 pr-4 text-[14px] placeholder:text-secondary hover:bg-border-custom focus:border-primary focus:bg-card focus:outline-none"
      />
    </form>
  )
}

export const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const isScrolled = useScroll(10)
  const { user, profile, signOut } = useAuth()
  const { totalCount, openDrawer } = useCart()
  const closeMenu = () => setIsMenuOpen(false)

  const links = [
    { name: 'Wardrobe', path: '/' },
    { name: 'Clothing', path: '/products?category=clothing' },
    { name: 'Footwear', path: '/products?category=footwear' },
    { name: 'Bags', path: '/products?category=bags' },
    { name: 'Electronics', path: '/products?category=electronics' },
  ]
  const utilityLinks = [
    { name: 'Bulk orders', path: '/bulk-order' },
    { name: 'Track order', path: '/orders' },
    { name: 'Help', path: '/contact' },
    ...(profile?.is_admin ? [{ name: 'Admin', path: '/admin/orders' }] : []),
  ]

  const isActive = (path: string) => {
    if (!path.startsWith('/products')) return location.pathname === path
    return (
      location.pathname === '/products' &&
      new URLSearchParams(location.search).get('category') === new URLSearchParams(path.split('?')[1]).get('category')
    )
  }

  const handleLogout = async () => {
    await signOut()
    closeMenu()
    navigate('/')
  }

  return (
    <>
      <div className="hidden bg-tile lg:block">
        <div className="mx-auto flex h-8 max-w-[1400px] items-center justify-between px-8 text-[12px] text-secondary">
          <span>Free shipping on orders over ₹800</span>
          <nav aria-label="Help and account" className="flex items-center divide-x divide-[#d3d2d8]">
            {utilityLinks.map((link) => (
              <Link key={link.name} to={link.path} className="px-3 leading-none hover:text-primary">
                {link.name}
              </Link>
            ))}
            <Link to={user ? '/profile' : '/login'} className="pl-3 leading-none hover:text-primary">
              {user ? 'Account' : 'Sign in'}
            </Link>
          </nav>
        </div>
      </div>

      <header
        className={cn(
          'sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md',
          isScrolled ? 'border-border-custom' : 'border-transparent'
        )}
      >
        <div className="mx-auto grid h-14 max-w-[1400px] grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 lg:h-16 lg:grid-cols-[1fr_auto_1fr] lg:px-8">
          <Link to="/" aria-label="Aurexiva home" className="justify-self-start">
            <AurexivaLogo />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
            {links.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                aria-current={isActive(link.path) ? 'page' : undefined}
                className={cn(
                  'border-b-2 py-1 text-[14px] font-medium',
                  isActive(link.path) ? 'border-primary' : 'border-transparent text-secondary hover:text-primary'
                )}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 justify-self-end">
            <SearchForm className="mr-1 hidden w-44 md:block xl:w-52" />
            <Link
              to={user ? '/profile' : '/login'}
              aria-label={user ? 'Account' : 'Sign in'}
              className="hidden h-10 w-10 place-items-center rounded-full hover:bg-tile sm:grid"
            >
              <User className="h-[19px] w-[19px]" strokeWidth={1.75} />
            </Link>
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Bag, ${totalCount} ${totalCount === 1 ? 'item' : 'items'}`}
              className="relative grid h-10 w-10 cursor-pointer place-items-center rounded-full hover:bg-tile"
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.75} />
              {totalCount > 0 && (
                <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-white">
                  {totalCount > 9 ? '9+' : totalCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu"
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full hover:bg-tile lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <SheetContent aria-describedby={undefined} className="w-[min(100vw,360px)] gap-0 overflow-y-auto px-5 pb-6 sm:max-w-none">
          <SheetTitle className="flex h-14 shrink-0 items-center text-[15px]">Menu</SheetTitle>
          <SearchForm onDone={closeMenu} />
          <nav aria-label="Menu" className="mt-4 flex flex-col">
            {links.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={closeMenu}
                className="border-b border-border-custom py-3 font-display text-[20px] font-semibold tracking-[-0.02em]"
              >
                {link.name}
              </Link>
            ))}
            {utilityLinks.map((link, i) => (
              <Link key={link.name} to={link.path} onClick={closeMenu} className={cn('py-2 text-[14px] text-secondary', i === 0 && 'mt-3')}>
                {link.name}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-2 pt-6">
            <Link
              to={user ? '/profile' : '/login'}
              onClick={closeMenu}
              className="grid h-11 place-items-center rounded-full bg-primary text-[14px] font-medium text-white"
            >
              {user ? 'My account' : 'Sign in'}
            </Link>
            {user && (
              <button type="button" onClick={handleLogout} className="h-10 cursor-pointer text-[14px] text-secondary hover:text-primary">
                Log out
              </button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
