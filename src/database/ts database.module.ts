import { Module, Global } from '@nestjs/common';
import { DatabaseService } from './ts database.service';

@Global()
@Module({
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}

