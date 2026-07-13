import { Controller, Get, Post, Body } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('api/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('drivers')
  getDrivers() {
    return this.usersService.getDrivers();
  }

  @Post()
  createUser(@Body() data: any) {
    return this.usersService.createUser(data);
  }
}
