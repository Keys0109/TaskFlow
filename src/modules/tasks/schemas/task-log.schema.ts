import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TaskLogDocument = HydratedDocument<TaskLog>;

@Schema({ timestamps: true })
export class TaskLog {
    @Prop({ type: Types.ObjectId, ref: 'Task', required: true })
    habit_id: Types.ObjectId;

    @Prop({ required: true })
    date: string; // ISO date string (YYYY-MM-DD)

    @Prop({ default: false })
    completed: boolean;

    @Prop({ default: null })
    notes: string;
}

export const TaskLogSchema = SchemaFactory.createForClass(TaskLog);
