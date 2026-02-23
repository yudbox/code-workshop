export interface User {
  id: number;
  name: string;
  email: string;
  username: string;
}

export interface SearchState {
  results: User[];
  isLoading: boolean;
  error: string | null;
}

export enum KeyboardKey {
  ArrowDown = "ArrowDown",
  ArrowUp = "ArrowUp",
  Enter = "Enter",
  Escape = "Escape",
}
