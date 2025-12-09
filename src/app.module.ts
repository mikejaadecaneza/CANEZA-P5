
import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/ts database.module';
import { PositionsModule } from './positions/position.module';

@Module({
  imports: [DatabaseModule, UsersModule, AuthModule, PositionsModule],
})
export class AppModule {}