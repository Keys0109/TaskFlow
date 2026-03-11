import { Frequency } from '../schemas/TaskBase.schema';

export class TaskResponseDto {
    id: string;
    user_id: string;
    name: string;
    description: string | null;
    frequency: Frequency;
    target_days: number[];
    color: string;
    icon: string;
    is_active: boolean;
    current_streak: number;
    longest_streak: number;
    createdAt: Date;
    updatedAt: Date;
}

export class TaskWithStatsDto extends TaskResponseDto {
    completion_rate: number;   // Percentage of completed days
    total_completions: number;
    last_completed: Date | null;
}
