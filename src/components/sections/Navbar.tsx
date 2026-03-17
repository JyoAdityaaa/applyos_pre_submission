import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"
import { useNavigate, useLocation } from "react-router-dom"

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const links = ["How It Works", "Features", "Tech Stack", "Compare", "Agent Demo", "Live Agent"]

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-bg/90 backdrop-blur-md border-b border-ink/10 shadow-sm" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-accent rounded flex items-center justify-center">
            <span className="font-display font-900 text-white text-xs tracking-wider">AO</span>
          </div>
          <span className="font-display font-700 text-xl tracking-wider uppercase text-ink">
            Apply<span className="text-accent">OS</span>
          </span>
        </a>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => {
            const isAgent = l === "Agent Demo";
            const isLiveAgent = l === "Live Agent";
            const hash = `#${l.toLowerCase().replace(/\s+/g, "-")}`
            
            let href = location.pathname === '/' ? hash : `/${hash}`
            if (isAgent) href = "/agent-demo"
            if (isLiveAgent) href = "/agent"
            return (
              <a
                key={l}
                href={href}
                className="font-body text-sm text-inkMuted hover:text-ink transition-colors duration-200 tracking-wide"
              >
                {l}
              </a>
            )
          })}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Button variant="outline" size="sm">
            GitHub
          </Button>
          <Button size="sm" onClick={() => navigate('/profile/setup')}>
            Join →
          </Button>
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-ink p-2"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-bg border-b border-ink/10 px-6 py-4 flex flex-col gap-4">
          {links.map((l) => {
            const isAgent = l === "Agent Demo";
            const isLiveAgent = l === "Live Agent";
            const hash = `#${l.toLowerCase().replace(/\s+/g, "-")}`
            
            let href = location.pathname === '/' ? hash : `/${hash}`
            if (isAgent) href = "/agent-demo"
            if (isLiveAgent) href = "/agent"
            return (
              <a
                key={l}
                href={href}
                className="font-body text-sm text-inkMuted hover:text-ink"
                onClick={() => setOpen(false)}
              >
                {l}
              </a>
            )
          })}
          <Button size="sm" className="w-full" onClick={() => {
            setOpen(false);
            navigate('/profile/setup');
          }}>Join →</Button>
        </div>
      )}
    </nav>
  )
}
