import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import type { User } from '../../generated/prisma/browser';
import { GetUser } from '../auth/decorator';
import { JwtGuard } from '../auth/guard';
import { UserService } from './user.service';
import { AdminGuard } from './guard';
import { UpdateProfileDto, UpdateUserDto, UserDto } from './dto/user.dto';

@UseGuards(JwtGuard)
@Controller('users')
export class UserController {
    constructor(private userService: UserService) {}
    
    @Get('me')
    getMe(@GetUser() user: User) {
        return user;
    }

    // Any signed-in user may edit their own name. Declared before ':id' so 'me' is never treated as an id.
    @Patch('me')
    updateMe(@GetUser() user: User, @Body() dto: UpdateProfileDto) {
        return this.userService.updateProfile(user.id, dto);
    }

    @UseGuards(AdminGuard)
    @Post()
    addUser(@Body() dto: UserDto) {
        return this.userService.addUser(dto)
    }

    @UseGuards(AdminGuard)
    @Get()
    findAll() {
        return this.userService.findAll()
    }

    @UseGuards(AdminGuard)
    @Patch(':id')
    update(@GetUser() actor: User, @Param('id') id: string, @Body() dto: UpdateUserDto) {
        return this.userService.update(id, dto, actor.id);
    }

    @UseGuards(AdminGuard)
    @Patch('/recover/:id')
    recover(@Param('id') id: string) {
        return this.userService.recover(id);
    }

    @UseGuards(AdminGuard)
    @Delete(':id')
    deleteUser(@GetUser() actor: User, @Param('id') id: string) {
        return this.userService.delete(id, actor.id);
    }
}