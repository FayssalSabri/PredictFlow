import { createClient, PostgrestError, SupabaseClient } from '@supabase/supabase-js'

// Récupération des variables d'environnement
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables')
}

// Création du client Supabase
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey)

/**
 * Helper pour gérer les erreurs Supabase
 * @param error - objet d'erreur de type PostgrestError | null | unknown
 * @returns { error: string }
 */
export const handleSupabaseError = (error: PostgrestError | unknown) => {
  if (error instanceof PostgrestError) {
    console.error('Supabase error:', error)
    return { error: error.message }
  } else if (error instanceof Error) {
    console.error('Supabase error:', error)
    return { error: error.message }
  } else {
    console.error('Unknown Supabase error:', error)
    return { error: 'Unknown error' }
  }
}
