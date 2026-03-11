import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard, GetUser } from '../../common';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get('profile')
    getProfile(@GetUser('_id') userId: string) {
        return this.usersService.getProfile(userId);
    }

    @Put('profile')
    updateProfile(
        @GetUser('_id') userId: string,
        @Body() updateUserDto: UpdateUserDto,
    ) {
        return this.usersService.updateProfile(userId, updateUserDto);
    }
}
