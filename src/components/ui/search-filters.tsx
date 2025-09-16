import { useState } from "react"
import { Search, Filter, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"

interface SearchFilters {
  query: string
  status: string
  sortBy: string
}

interface SearchFiltersProps {
  filters: SearchFilters
  onFiltersChange: (filters: SearchFilters) => void
  className?: string
}

export function SearchFilters({ filters, onFiltersChange, className }: SearchFiltersProps) {
  const [isOpen, setIsOpen] = useState(false)

  const updateFilter = (key: keyof SearchFilters, value: string) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const clearFilters = () => {
    onFiltersChange({ query: filters.query, status: "", sortBy: "" })
  }

  const activeFiltersCount = [filters.status, filters.sortBy].filter(Boolean).length

  return (
    <div className={className}>
      <div className="flex gap-2">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={filters.query}
            onChange={(e) => updateFilter("query", e.target.value)}
            placeholder="Cerca fumetti..."
            className="pl-10 animate-fade-in"
          />
        </div>

        {/* Filters popover */}
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon" className="relative">
              <Filter className="h-4 w-4" />
              {activeFiltersCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs flex items-center justify-center animate-scale-in"
                >
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4 bg-popover" align="end">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Filtri</h4>
                {activeFiltersCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="h-8 px-2 text-xs"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Cancella
                  </Button>
                )}
              </div>

              <Separator />

              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium mb-2 block">Stato</label>
                  <Select value={filters.status} onValueChange={(value) => updateFilter("status", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Tutti gli stati" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      <SelectItem value="ongoing">In corso</SelectItem>
                      <SelectItem value="completed">Completato</SelectItem>
                      <SelectItem value="hiatus">In pausa</SelectItem>
                      <SelectItem value="cancelled">Cancellato</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Ordina per</label>
                  <Select value={filters.sortBy} onValueChange={(value) => updateFilter("sortBy", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Rilevanza" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      <SelectItem value="relevance">Rilevanza</SelectItem>
                      <SelectItem value="title">Titolo A-Z</SelectItem>
                      <SelectItem value="title_desc">Titolo Z-A</SelectItem>
                      <SelectItem value="rating">Voto più alto</SelectItem>
                      <SelectItem value="views">Più visti</SelectItem>
                      <SelectItem value="recent">Più recenti</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Active filters display */}
      {activeFiltersCount > 0 && (
        <div className="flex items-center gap-2 mt-3 animate-fade-in">
          <span className="text-sm text-muted-foreground">Filtri attivi:</span>
          {filters.status && (
            <Badge variant="secondary" className="gap-1">
              Stato: {
                filters.status === "ongoing" ? "In corso" :
                filters.status === "completed" ? "Completato" :
                filters.status === "hiatus" ? "In pausa" : "Cancellato"
              }
              <X 
                className="h-3 w-3 cursor-pointer hover:text-destructive" 
                onClick={() => updateFilter("status", "")}
              />
            </Badge>
          )}
          {filters.sortBy && (
            <Badge variant="secondary" className="gap-1">
              Ordine: {
                filters.sortBy === "title" ? "A-Z" :
                filters.sortBy === "title_desc" ? "Z-A" :
                filters.sortBy === "rating" ? "Voto" :
                filters.sortBy === "views" ? "Visualizzazioni" : "Recenti"
              }
              <X 
                className="h-3 w-3 cursor-pointer hover:text-destructive" 
                onClick={() => updateFilter("sortBy", "")}
              />
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}