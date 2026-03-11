import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TaskDocument = HydratedDocument<Task>;

export enum Frequency {
    DAILY = 'daily',
    WEEKLY = 'weekly',
    CUSTOM = 'custom',
}

@Schema({ timestamps: true })
export class Task {
    @Prop({ required: true, minlength: 1, maxlength: 100 })
    name: string;

    @Prop({ type: String, maxlength: 500, default: null })
    description: string | null;

    @Prop({ type: String, enum: Frequency, default: Frequency.DAILY })
    frequency: Frequency;

    @Prop({
        type: [Number],
        default: [0, 1, 2, 3, 4, 5, 6],
        validate: {
            validator: (v: number[]) => v.every((d) => d >= 0 && d <= 6),
            message: 'target_days must contain values between 0 (Monday) and 6 (Sunday)',
        },
    })
    target_days: number[];

    @Prop({
        default: '#6366f1',
        match: /^#[0-9a-fA-F]{6}$/,
    })
    color: string;

    @Prop({ default: '📝' })
    icon: string;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    user_id: Types.ObjectId;

    @Prop({ default: true })
    is_active: boolean;

    @Prop({ default: 0 })
    current_streak: number;

    @Prop({ default: 0 })
    longest_streak: number;

    // Added by timestamps: true
    createdAt: Date;
    updatedAt: Date;
}

export const TaskSchema = SchemaFactory.createForClass(Task);
