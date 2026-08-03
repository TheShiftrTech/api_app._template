import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BaseCrudController } from '@core/base';
import { Animals } from '@entities/animals.entity';
import { AnimalsService } from './animals.service';

@ApiTags('Animalss')
@Controller('animalss')
export class AnimalsController extends BaseCrudController<Animals> {
  constructor(animalsService: AnimalsService) {
    super(animalsService);
  }

  @Get()
  @ApiOperation({ summary: 'List animalss' })
  @ApiOkResponse({ description: 'List of animalss' })
  findAll(): Promise<Animals[]> {
    return this.service.findAll();
  }
}
