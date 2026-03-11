import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument } from './schemas/TaskBase.schema';
import { TaskLog, TaskLogDocument } from './schemas/task-log.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
    constructor(
        @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
        @InjectModel(TaskLog.name) private readonly taskLogModel: Model<TaskLogDocument>,
    ) { }

    // ─── Create ────────────────────────────────────────────────────────

    async createTask(createTaskDto: CreateTaskDto, userId: string) {
        const task = await this.taskModel.create({
            ...createTaskDto,
            user_id: userId,
            is_active: true,
            current_streak: 0,
            longest_streak: 0,
        });

        return this.formatResponse(task);
    }

    // ─── Get All (with stats) ──────────────────────────────────────────

    async getAllTasks(userId: string) {
        const tasks = await this.taskModel.find({
            user_id: userId,
            is_active: true,
        });

        const results = await Promise.all(
            tasks.map(async (task) => ({
                ...this.formatResponse(task),
                ...(await this.calculateStats(task._id.toString())),
            })),
        );

        return results;
    }

    // ─── Get One (with stats) ─────────────────────────────────────────

    async getTaskById(taskId: string, userId: string) {
        const task = await this.findOrFail(taskId, userId);
        const stats = await this.calculateStats(task._id.toString());

        return { ...this.formatResponse(task), ...stats };
    }

    // ─── Update ────────────────────────────────────────────────────────

    async updateTask(taskId: string, updateTaskDto: UpdateTaskDto, userId: string) {
        await this.findOrFail(taskId, userId);

        // Only include explicitly provided fields
        const updateData: Record<string, any> = {};
        for (const [key, value] of Object.entries(updateTaskDto)) {
            if (value !== undefined) {
                updateData[key] = value;
            }
        }

        const updated = await this.taskModel.findByIdAndUpdate(
            taskId,
            { $set: updateData },
            { new: true },
        );

        if (!updated) {
            throw new NotFoundException('Task not found');
        }

        return this.formatResponse(updated);
    }

    // ─── Delete (soft delete) ─────────────────────────────────────────

    async deleteTask(taskId: string, userId: string): Promise<void> {
        const result = await this.taskModel.updateOne(
            { _id: new Types.ObjectId(taskId), user_id: userId },
            { $set: { is_active: false } },
        );

        if (result.matchedCount === 0) {
            throw new NotFoundException('Task not found');
        }
    }

    // ─── Private Helpers ──────────────────────────────────────────────

    private async findOrFail(taskId: string, userId: string): Promise<TaskDocument> {
        const task = await this.taskModel.findOne({
            _id: new Types.ObjectId(taskId),
            user_id: userId,
        });

        if (!task) {
            throw new NotFoundException('Task not found');
        }

        return task;
    }

    private async calculateStats(taskId: string) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const logs = await this.taskLogModel.find({
            habit_id: taskId,
            date: { $gte: thirtyDaysAgo.toISOString().split('T')[0] },
        });

        const completedLogs = logs.filter((log) => log.completed);
        const totalCompletions = completedLogs.length;

        // Completion rate based on target days
        const task = await this.taskModel.findById(taskId);
        const targetDaysCount = task?.target_days?.length ?? 7;
        const expectedDays = (targetDaysCount / 7) * 30;
        const completionRate =
            expectedDays > 0
                ? Math.round((totalCompletions / expectedDays) * 1000) / 10
                : 0;

        // Last completed date
        let lastCompleted: Date | null = null;
        if (completedLogs.length > 0) {
            const lastLog = completedLogs.reduce((latest, log) =>
                log.date > latest.date ? log : latest,
            );
            lastCompleted = new Date(lastLog.date);
        }

        return {
            completion_rate: completionRate,
            total_completions: totalCompletions,
            last_completed: lastCompleted,
        };
    }

    private formatResponse(task: TaskDocument) {
        const obj = task.toObject();
        return {
            _id: obj._id,
            name: obj.name,
            description: obj.description,
            frequency: obj.frequency,
            target_days: obj.target_days,
            color: obj.color,
            icon: obj.icon,
            user_id: obj.user_id,
            is_active: obj.is_active,
            current_streak: obj.current_streak,
            longest_streak: obj.longest_streak,
            createdAt: obj.createdAt,
            updatedAt: obj.updatedAt,
        };
    }
}
