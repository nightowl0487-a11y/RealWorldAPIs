import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return '우린는 무적의 강자들이다!';
  }
}
