
import { Module } from '@nestjs/common';
import { PositionsService } from './position.service'
import { PositionsController } from './position.controller'
import { DatabaseModule } from '../database/ts database.module'



@Module({
  imports: [DatabaseModule],
  controllers: [PositionsController],
  providers: [PositionsService],
  exports: [PositionsService],
})
export class PositionsModule {}