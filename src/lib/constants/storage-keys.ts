// Every key the app saves in the browser's localStorage / sessionStorage.
// Never change a value: browsers already have them saved.
export const STORAGE_KEYS = {
  landingIntro: 'landing-intro',
  weMetPromptSeen: (meetupId: string) => `we-met-prompt-seen:${meetupId}`,
  reviewPromptSeen: (meetupId: string) => `review-prompt-seen:${meetupId}`
} as const
