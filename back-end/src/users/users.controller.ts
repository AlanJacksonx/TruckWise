import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('api/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('drivers')
  getDrivers() {
    return this.usersService.getDrivers();
  }

  @Get('drivers/:adminId')
  getMyDrivers(@Param('adminId') adminId: string) {
    return this.usersService.getMyDrivers(adminId);
  }

  @Post()
  createUser(@Body() data: any) {
    return this.usersService.createUser(data);
  }
}
