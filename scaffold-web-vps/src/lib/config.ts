import type { PublicConfig } from '@shared/config'

export const config: PublicConfig = JSON.parse(document.getElementById('public-config')!.textContent!)
