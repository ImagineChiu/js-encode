export interface SystemState {
  isInitialized: boolean
  isLoading: boolean
  error: string | null
  checkInCompleted: boolean
}

export const initialSystemState: SystemState = {
    isInitialized: false,
    isLoading: false,
    error: null,
    checkInCompleted: false,
};
