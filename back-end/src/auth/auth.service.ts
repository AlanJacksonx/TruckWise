import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async login(email: string, pass: string) {
    const user = await this.prisma.user.findUnique({ 
      where: { email },
      include: {
        trucks: {
          include: { camera: true }
        }
      }
    });
    if (!user || user.password !== pass) {
      throw new UnauthorizedException('Credenciais inválidas');
    }
    const { password, ...result } = user;
    return { success: true, user: result };
  }
}
