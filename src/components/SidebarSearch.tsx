import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { filterSearchableTools } from '../data/sidebarSearch'
import type { SearchableItem } from '../data/sidebarSearch'

export type LayoutStyles = {
  searchWrap?: string
  searchIcon?: string
  searchInput?: string
  searchShortcut?: string
  searchDropdown?: string
  searchDropdownList?: string
  searchDropdownItem?: string
  searchDropdownItemTitle?: string
  searchDropdownItemAr?: string
  searchDropdownEmpty?: string
  [key: string]: string | undefined
}

type SidebarSearchProps = {
  layoutStyles: LayoutStyles
  onSelect?: () => void
}

export function SidebarSearch({ layoutStyles, onSelect }: SidebarSearchProps) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [highlightIndex, setHighlightIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const results = filterSearchableTools(query)
  const showDropdown = open && results.length > 0
  const showEmpty = open && query.trim() && results.length === 0

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    setHighlightIndex(0)
  }, [query])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown && !showEmpty) {
      if (e.key === 'Escape') setOpen(false)
      return
    }
    if (e.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightIndex((i) => (i < results.length - 1 ? i + 1 : 0))
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightIndex((i) => (i > 0 ? i - 1 : results.length - 1))
      return
    }
    if (e.key === 'Enter' && results[highlightIndex]) {
      e.preventDefault()
      goTo(results[highlightIndex])
    }
  }

  const goTo = (item: SearchableItem) => {
    navigate(item.href)
    setQuery('')
    setOpen(false)
    setHighlightIndex(0)
    onSelect?.()
  }

  return (
    <div ref={containerRef} className={layoutStyles.searchWrap}>
      <span className={layoutStyles.searchIcon} aria-hidden>⌘</span>
      <input
        ref={inputRef}
        type="text"
        className={layoutStyles.searchInput}
        placeholder="Search tools..."
        aria-label="Search tools"
        aria-autocomplete="list"
        aria-expanded={Boolean(showDropdown || showEmpty)}
        aria-controls="sidebar-search-results"
        id="sidebar-search-input"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
      />
      <span className={layoutStyles.searchShortcut}>⌘K</span>

      {(showDropdown || showEmpty) && (
        <div
          id="sidebar-search-results"
          role="listbox"
          className={layoutStyles.searchDropdown}
        >
          {showEmpty && (
            <div className={layoutStyles.searchDropdownEmpty}>
              No tools match &quot;{query.trim()}&quot;
            </div>
          )}
          {showDropdown && (
            <ul className={layoutStyles.searchDropdownList}>
              {results.map((item, i) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={layoutStyles.searchDropdownItem}
                    style={i === highlightIndex ? { background: '#f0fdf4' } : undefined}
                    onMouseEnter={() => setHighlightIndex(i)}
                    onClick={() => goTo(item)}
                    role="option"
                    aria-selected={i === highlightIndex}
                  >
                    <span className={layoutStyles.searchDropdownItemTitle}>
                      {item.title}
                    </span>
                    <span className={layoutStyles.searchDropdownItemAr}>
                      {item.titleAr}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
