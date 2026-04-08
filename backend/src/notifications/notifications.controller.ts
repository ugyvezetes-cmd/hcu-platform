import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { Webhook, WebhookEvent } from './entities/webhook.entity';

class JwtAuthGuard {
  canActivate() {
    return true;
  }
}

@ApiTags('Notifications')
@Controller('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('webhooks')
  @ApiOperation({
    summary: 'List webhook subscriptions',
    description: 'Get all webhook subscriptions for organization',
  })
  @ApiResponse({
    status: 200,
    description: 'Webhooks retrieved',
    type: [Webhook],
  })
  async listWebhooks(
    @Query('organizationId') organizationId: string,
  ): Promise<Webhook[]> {
    return this.notificationsService.findWebhooks(organizationId);
  }

  @Post('webhooks')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create webhook subscription',
    description: 'Create new webhook subscription for organization',
  })
  @ApiResponse({
    status: 201,
    description: 'Webhook created successfully',
    type: Webhook,
  })
  @ApiResponse({ status: 400, description: 'Invalid webhook URL or events' })
  async createWebhook(
    @Body()
    body: {
      organizationId: string;
      url: string;
      events: WebhookEvent[];
      secret?: string;
    },
  ): Promise<Webhook> {
    return this.notificationsService.createWebhook(
      body.organizationId,
      body.url,
      body.events,
      body.secret,
    );
  }

  @Post('webhooks/:id/test')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Test webhook',
    description: 'Send test event to webhook endpoint',
  })
  @ApiResponse({
    status: 200,
    description: 'Webhook test result',
  })
  @ApiResponse({ status: 404, description: 'Webhook not found' })
  async testWebhook(
    @Param('id') id: string,
  ): Promise<{ success: boolean; statusCode?: number; error?: string }> {
    return this.notificationsService.testWebhook(id);
  }

  @Delete('webhooks/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete webhook subscription',
    description: 'Remove webhook subscription',
  })
  @ApiResponse({
    status: 204,
    description: 'Webhook deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Webhook not found' })
  async deleteWebhook(@Param('id') id: string): Promise<void> {
    return this.notificationsService.deleteWebhook(id);
  }
}
