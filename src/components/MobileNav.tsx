import Link from 'next/link'
import { Home, Search, MapPin, User } from 'lucide-react'

export function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-50">
      <div className="flex justify-around py-2">
        <Link href="/" className="flex flex-col items-center text-xs text-gray-600 py-1">
          <Home className="w-5 h-5" />
          <span>홈</span>
        </Link>
        <Link href="/search" className="flex flex-col items-center text-xs text-gray-600 py-1">
          <Search className="w-5 h-5" />
          <span>검색</span>
        </Link>
        <Link href="/region" className="flex flex-col items-center text-xs text-gray-600 py-1">
          <MapPin className="w-5 h-5" />
          <span>지역</span>
        </Link>
        <Link href="/login" className="flex flex-col items-center text-xs text-gray-600 py-1">
          <User className="w-5 h-5" />
          <span>내정보</span>
        </Link>
      </div>
    </nav>
  )
}
