export interface AuthState {
  isCheckedIn: boolean
  account: string | null
  currency: string | null
  avatarNumber: number | null
  homeUrl?: string
  assignLine?: string
}

export const initialAuthState: AuthState = {
    isCheckedIn: false,
    account: null,
    currency: null,
    avatarNumber: null,
    homeUrl: undefined,
    assignLine: undefined,
};
