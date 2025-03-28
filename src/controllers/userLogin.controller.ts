import { JsonController, Post, Body, UnauthorizedError } from 'routing-controllers';
import { OpenAPI } from 'routing-controllers-openapi';
import { Service } from 'typedi';
import { UserLoginService } from '@/services/userLogin.service';

@Service()
@JsonController('/auth')
export class UserLoginController {
  constructor(private readonly userLoginService: UserLoginService) {}

  @Post('/login')
  @OpenAPI({ summary: 'User login', description: 'Authenticate user and return a JWT token' })
  async login(@Body() body: { userName: string; password: string }): Promise<{ token: string }> {
    try {
      const token = await this.userLoginService.loginUser(body.userName, body.password);
      return { token };
    } catch (error) {
      throw new UnauthorizedError(error.message);
    }
  }
}
