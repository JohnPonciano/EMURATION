export interface Theme {
  id: string
  name: string
  author?: string
  colors: Record<string, string>
  fonts?: {
    primary?: string
    secondary?: string
  }
  backgroundImage?: string
}
