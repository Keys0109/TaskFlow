import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsEnum,
    IsArray,
    IsInt,
    Min,
    Max,
    MaxLength,
    MinLength,
    Matches,
    ArrayMinSize,
} from 'class-validator';
import { Frequency } from '../schemas/TaskBase.schema';

export class CreateTaskDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(1)
    @MaxLength(100)
    name: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    description?: string;

    @IsOptional()
    @IsEnum(Frequency)
    frequency?: Frequency = Frequency.DAILY;

    @IsOptional()
    @IsArray()
    @ArrayMinSize(1)
    @IsInt({ each: true })
    @Min(0, { each: true })
    @Max(6, { each: true })
    target_days?: number[] = [0, 1, 2, 3, 4, 5, 6];

    @IsOptional()
    @IsString()
    @Matches(/^#[0-9a-fA-F]{6}$/, {
        message: 'color must be a valid hex color (e.g. #6366f1)',
    })
    color?: string = '#6366f1';

    @IsOptional()
    @IsString()
    icon?: string = '📝';
}
