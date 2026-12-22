import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/users/entities/user.orm-entity';
import {
  encryptPassword,
  isValidPassword,
} from 'src/common/tools/utils/encrypt.util';
import { AuthLoginDto } from './dto/auth-login.dto';
import { RegisterLoginDto } from './dto/register-login.dto';
import { State } from 'src/common/enums/state.enum';
import { AuthMapper } from './mapper/auth-response.interface';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}
  async login(AuthLoginDto: AuthLoginDto) {
    const { email, password } = AuthLoginDto;

    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .andWhere('user.audState = :audState', { audState: State.ACTIVE })
      .getOne();
    if (!user)
      throw new UnauthorizedException('Usuario o Contraseña incorrecta');
    if (!isValidPassword(password, user.password))
      throw new UnauthorizedException('Usuario o Contraseña incorrecta');

    return {
      ...AuthMapper.authToResponse(user),
      token: this.getJwt({ email }),
    };
  }

  async register(registerLoginDto: RegisterLoginDto) {
    const { email, password } = registerLoginDto;
    const user = await this.userRepository.findOne({
      where: { email, audState: State.ACTIVE },
    });
    if (user) throw new BadRequestException('Email ya registrado');
    try {
      const userData = {
        email: email.toLowerCase(),
        password: encryptPassword(password),
      };
      const user = this.userRepository.create(userData);
      await this.userRepository.save(user);
      if (user) return { isCreated: true };
      return { isCreated: false };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('Revise los logs');
    }
  }

  private getJwt(payload: JwtPayload) {
    return this.jwtService.sign(payload);
  }
}
