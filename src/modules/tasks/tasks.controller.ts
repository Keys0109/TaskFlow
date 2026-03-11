import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { JwtAuthGuard, GetUser, ParseObjectIdPipe } from '../../common';

@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    @Post()
    create(@Body() createTaskDto: CreateTaskDto, @GetUser('_id') userId: string) {
        return this.tasksService.createTask(createTaskDto, userId);
    }

    @Get()
    findAll(@GetUser('_id') userId: string) {
        return this.tasksService.getAllTasks(userId);
    }

    @Get(':id')
    findOne(
        @Param('id', ParseObjectIdPipe) id: string,
        @GetUser('_id') userId: string,
    ) {
        return this.tasksService.getTaskById(id, userId);
    }

    @Put(':id')
    update(
        @Param('id', ParseObjectIdPipe) id: string,
        @Body() updateTaskDto: UpdateTaskDto,
        @GetUser('_id') userId: string,
    ) {
        return this.tasksService.updateTask(id, updateTaskDto, userId);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(
        @Param('id', ParseObjectIdPipe) id: string,
        @GetUser('_id') userId: string,
    ) {
        return this.tasksService.deleteTask(id, userId);
    }
}
