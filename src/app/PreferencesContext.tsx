/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

const translations = {
  en: {
    serviceDesk: 'Service Desk',
    toggleTheme: 'Toggle theme',
    checkingSession: 'Checking your session…',
    signIn: 'Sign in',
    signInDescription: 'Sign in with your Service Desk account.',
    signingIn: 'Signing in…',
    signOut: 'Sign out',
    emailAddress: 'Email address',
    password: 'Password',
    loginFailed: 'Sign-in failed. Please try again.',
    logoutFailed: 'Could not sign out. Please try again.',
    languageLabel: 'Language',
    requests: 'Requests',
    requestsDescription: 'View and track submitted service requests.',
    createRequest: 'Create request',
    allRequests: 'All requests',
    myRequests: 'My requests',
    requestScope: 'Request view',
    assignedToMe: 'Assigned to me',
    operatorCannotCreateRequests: 'Operators cannot create requests.',
    request: 'request',
    requestsPlural: 'requests',
    filterByTitle: 'Filter by title',
    searchRequestTitles: 'Search request titles',
    filterByStatus: 'Filter by status',
    filterByUrgency: 'Filter by urgency',
    allStatuses: 'All statuses',
    allUrgencies: 'All urgencies',
    new: 'New',
    inProgress: 'In progress',
    resolved: 'Resolved',
    loadingRequests: 'Loading requests…',
    loadingRequest: 'Loading request…',
    tryAgain: 'Try again',
    noMatchingRequests: 'No matching requests',
    adjustFilters: 'Try adjusting the title or status filters.',
    noRequestsToDisplay: 'No requests to display',
    showing: 'Showing',
    of: 'of',
    perPage: 'Per page',
    requestPages: 'Request pages',
    previous: 'Previous',
    page: 'Page',
    next: 'Next',
    title: 'Title',
    titleLengthHint: '3–100 characters',
    titleLengthError: 'Title must be between 3 and 100 characters.',
    category: 'Category',
    status: 'Status',
    urgency: 'Urgency',
    creator: 'Creator',
    assignedOperator: 'Assigned operator',
    dateCreated: 'Date created',
    actions: 'Actions',
    unassigned: 'Unassigned',
    assignOperator: 'Assign operator',
    selectOperator: 'Select an operator',
    loadingOperators: 'Loading operators…',
    noOperatorsAvailable: 'No operators are available.',
    assignTo: 'Assign to',
    assigning: 'Assigning…',
    unexpectedOperatorsLoadError:
      'An unexpected error occurred while loading operators.',
    unexpectedAssignmentError:
      'An unexpected error occurred while assigning the request.',
    advanceStatus: 'Advance request status',
    changeStatus: 'Change request status?',
    close: 'Close',
    advance: 'Advance',
    from: 'from',
    to: 'to',
    cancel: 'Cancel',
    changing: 'Changing…',
    confirm: 'Confirm',
    backToRequests: 'Back to requests',
    createARequest: 'Create a request',
    createRequestDescription:
      'Describe what you need help with and submit it to the service desk.',
    requestSubmitted: 'Request submitted successfully.',
    requestId: 'Request ID:',
    viewAllRequests: 'View all requests',
    description: 'Description',
    descriptionLengthHint: '10–2000 characters',
    descriptionLengthError:
      'Description must be between 10 and 2000 characters.',
    categoryPlaceholder: 'e.g. Hardware, Software, Access',
    low: 'Low',
    normal: 'Normal',
    high: 'High',
    critical: 'Critical',
    submitting: 'Submitting…',
    submitRequest: 'Submit request',
    requestDetails: 'Request details',
    unknownDate: 'Unknown date',
    unknown: 'Unknown',
    notRecorded: 'Not recorded',
    statusHistory: 'Status history',
    noStatusHistory: 'No status history has been recorded.',
    changedBy: 'Changed by',
    darkMode: 'Dark mode',
    lightMode: 'Light mode',
    englishLanguage: 'English',
    frenchLanguage: 'French',
    sortBy: 'Sort by',
    sorted: 'sorted',
    activateToSort: 'activate to sort',
    descendingOrder: 'in descending order',
    ascendingOrder: 'in ascending order',
    ascending: 'ascending',
    descending: 'descending',
    unexpectedStatusChangeError:
      'An unexpected error occurred while changing the status.',
    unexpectedRequestLoadError:
      'An unexpected error occurred while loading the request.',
    unexpectedCreateError:
      'An unexpected error occurred while creating the request.',
  },
  fr: {
    serviceDesk: 'Centre de services',
    toggleTheme: 'Changer le thème',
    checkingSession: 'Vérification de la session…',
    signIn: 'Se connecter',
    signInDescription: 'Connectez-vous avec votre compte du centre de services.',
    signingIn: 'Connexion…',
    signOut: 'Se déconnecter',
    emailAddress: 'Adresse e-mail',
    password: 'Mot de passe',
    loginFailed: 'Échec de la connexion. Veuillez réessayer.',
    logoutFailed: 'Impossible de se déconnecter. Veuillez réessayer.',
    languageLabel: 'Langue',
    requests: 'Demandes',
    requestsDescription: 'Consultez et suivez les demandes de service soumises.',
    createRequest: 'Créer une demande',
    allRequests: 'Toutes les demandes',
    myRequests: 'Mes demandes',
    requestScope: 'Affichage des demandes',
    assignedToMe: 'Assignées à moi',
    operatorCannotCreateRequests: 'Les opérateurs ne peuvent pas créer de demandes.',
    request: 'demande',
    requestsPlural: 'demandes',
    filterByTitle: 'Filtrer par titre',
    searchRequestTitles: 'Rechercher des demandes par titre',
    filterByStatus: 'Filtrer par statut',
    filterByUrgency: 'Filtrer par urgence',
    allStatuses: 'Tous les statuts',
    allUrgencies: 'Toutes les urgences',
    new: 'Nouvelle',
    inProgress: 'En cours',
    resolved: 'Résolue',
    loadingRequests: 'Chargement des demandes…',
    loadingRequest: 'Chargement de la demande…',
    tryAgain: 'Réessayer',
    noMatchingRequests: 'Aucune demande correspondante',
    adjustFilters: 'Essayez de modifier les filtres de titre ou de statut.',
    noRequestsToDisplay: 'Aucune demande à afficher',
    showing: 'Affichage de',
    of: 'sur',
    perPage: 'Par page',
    requestPages: 'Pages des demandes',
    previous: 'Précédent',
    page: 'Page',
    next: 'Suivant',
    title: 'Titre',
    titleLengthHint: '3 à 100 caractères',
    titleLengthError: 'Le titre doit contenir entre 3 et 100 caractères.',
    category: 'Catégorie',
    status: 'Statut',
    urgency: 'Urgence',
    creator: 'Créateur',
    assignedOperator: 'Opérateur assigné',
    dateCreated: 'Date de création',
    actions: 'Actions',
    unassigned: 'Non assignée',
    assignOperator: 'Assigner un opérateur',
    selectOperator: 'Sélectionner un opérateur',
    loadingOperators: 'Chargement des opérateurs…',
    noOperatorsAvailable: 'Aucun opérateur disponible.',
    assignTo: 'Assigner à',
    assigning: 'Assignation…',
    unexpectedOperatorsLoadError:
      'Une erreur inattendue est survenue lors du chargement des opérateurs.',
    unexpectedAssignmentError:
      'Une erreur inattendue est survenue lors de l’assignation de la demande.',
    advanceStatus: 'Faire avancer le statut de la demande',
    changeStatus: 'Modifier le statut de la demande ?',
    close: 'Fermer',
    advance: 'Faire passer',
    from: 'de',
    to: 'à',
    cancel: 'Annuler',
    changing: 'Modification…',
    confirm: 'Confirmer',
    backToRequests: 'Retour aux demandes',
    createARequest: 'Créer une demande',
    createRequestDescription:
      'Décrivez votre besoin et envoyez-le au centre de services.',
    requestSubmitted: 'Demande envoyée avec succès.',
    requestId: 'Nº de demande :',
    viewAllRequests: 'Voir toutes les demandes',
    description: 'Description',
    descriptionLengthHint: '10 à 2 000 caractères',
    descriptionLengthError:
      'La description doit contenir entre 10 et 2 000 caractères.',
    categoryPlaceholder: 'p. ex. matériel, logiciel, accès',
    low: 'Faible',
    normal: 'Normale',
    high: 'Élevée',
    critical: 'Critique',
    submitting: 'Envoi…',
    submitRequest: 'Envoyer la demande',
    requestDetails: 'Détails de la demande',
    unknownDate: 'Date inconnue',
    unknown: 'Inconnu',
    notRecorded: 'Non renseigné',
    statusHistory: 'Historique du statut',
    noStatusHistory: 'Aucun historique de statut n’a été enregistré.',
    changedBy: 'Modifié par',
    darkMode: 'Mode sombre',
    lightMode: 'Mode clair',
    englishLanguage: 'Anglais',
    frenchLanguage: 'Français',
    sortBy: 'Trier par',
    sorted: 'trié',
    activateToSort: 'activer pour trier',
    descendingOrder: 'par ordre décroissant',
    ascendingOrder: 'par ordre croissant',
    ascending: 'croissant',
    descending: 'décroissant',
    unexpectedStatusChangeError:
      'Une erreur inattendue est survenue lors de la modification du statut.',
    unexpectedRequestLoadError:
      'Une erreur inattendue est survenue lors du chargement de la demande.',
    unexpectedCreateError:
      'Une erreur inattendue est survenue lors de la création de la demande.',
  },
} as const

type Language = keyof typeof translations
type Theme = 'light' | 'dark'
type Messages = (typeof translations)[Language]

interface PreferencesContextValue {
  language: Language
  theme: Theme
  messages: Messages
  setLanguage: (language: Language) => void
  toggleTheme: () => void
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en')
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    document.documentElement.dataset.bsTheme = theme
  }, [theme])

  return (
    <PreferencesContext.Provider
      value={{
        language,
        theme,
        messages: translations[language],
        setLanguage,
        toggleTheme: () =>
          setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light')),
      }}
    >
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const preferences = useContext(PreferencesContext)
  if (!preferences) {
    throw new Error('usePreferences must be used within a PreferencesProvider')
  }
  return preferences
}
