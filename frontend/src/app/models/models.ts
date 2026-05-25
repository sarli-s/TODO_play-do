export interface Task {
  id: number;
  title: string;
  completed: boolean;
  xp_reward: number;
}

export interface User {
  id: number;
  username: string;
  xp: number;
  level: number;
  streak: number;
}
