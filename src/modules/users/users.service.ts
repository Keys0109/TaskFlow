import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../auth/schemas/user.schema';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
    constructor(
        @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    ) { }

    async getProfile(userId: string) {
        const user = await this.userModel.findById(userId).select('-password');

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }

    async updateProfile(userId: string, updateUserDto: UpdateUserDto) {
        // Check for email conflict if email is being changed
        if (updateUserDto.email) {
            const existing = await this.userModel.findOne({
                email: updateUserDto.email,
                _id: { $ne: userId },
            });

            if (existing) {
                throw new ConflictException('Email already in use');
            }
        }

        const user = await this.userModel
            .findByIdAndUpdate(userId, { $set: updateUserDto }, { new: true })
            .select('-password');

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }
}
