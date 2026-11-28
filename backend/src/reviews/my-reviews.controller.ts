import { Controller, Get, UseGuards } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Role } from '../users/role.enum';
import { ReviewsService } from './reviews.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.USER)
@Controller('reviews')
export class MyReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get('mine')
  findMine(@CurrentUser() user: AuthUser) {
    return this.reviewsService.findByUser(user.id);
  }
}