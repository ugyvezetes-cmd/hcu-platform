import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Webhook, WebhookEvent } from './entities/webhook.entity';
import * as crypto from 'crypto';

interface EmailMessage {
  to: string;
  subject: string;
  body: string;
  html?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Webhook)
    private webhookRepository: Repository<Webhook>,
  ) {}

  async sendEmail(message: EmailMessage): Promise<{ success: boolean; messageId?: string }> {
    // In real implementation, integrate with email service (SendGrid, AWS SES, etc.)
    console.log('Sending email:', message);
    return {
      success: true,
      messageId: `msg_${Date.now()}`,
    };
  }

  async dispatchWebhook(
    organizationId: string,
    event: WebhookEvent,
    payload: Record<string, any>,
  ): Promise<void> {
    const webhooks = await this.webhookRepository.find({
      where: {
        organizationId,
        active: true,
      },
    });

    for (const webhook of webhooks) {
      if (webhook.events.includes(event)) {
        await this.triggerWebhook(webhook, event, payload);
      }
    }
  }

  async createWebhook(
    organizationId: string,
    url: string,
    events: WebhookEvent[],
    secret?: string,
  ): Promise<Webhook> {
    if (!this.isValidUrl(url)) {
      throw new BadRequestException('Invalid webhook URL');
    }

    if (events.length === 0) {
      throw new BadRequestException('At least one event must be selected');
    }

    const webhook = this.webhookRepository.create({
      organizationId,
      url,
      events,
      secret: secret || this.generateSecret(),
      active: true,
    });

    return this.webhookRepository.save(webhook);
  }

  async findWebhooks(organizationId: string): Promise<Webhook[]> {
    return this.webhookRepository.find({
      where: { organizationId },
      order: { createdAt: 'DESC' },
    });
  }

  async updateWebhook(
    id: string,
    url?: string,
    events?: WebhookEvent[],
    active?: boolean,
  ): Promise<Webhook> {
    const webhook = await this.webhookRepository.findOne({
      where: { id },
    });

    if (!webhook) {
      throw new NotFoundException(`Webhook with ID ${id} not found`);
    }

    if (url) {
      if (!this.isValidUrl(url)) {
        throw new BadRequestException('Invalid webhook URL');
      }
      webhook.url = url;
    }

    if (events && events.length > 0) {
      webhook.events = events;
    }

    if (active !== undefined) {
      webhook.active = active;
    }

    return this.webhookRepository.save(webhook);
  }

  async deleteWebhook(id: string): Promise<void> {
    const webhook = await this.webhookRepository.findOne({
      where: { id },
    });

    if (!webhook) {
      throw new NotFoundException(`Webhook with ID ${id} not found`);
    }

    await this.webhookRepository.remove(webhook);
  }

  async testWebhook(id: string): Promise<{ success: boolean; statusCode?: number; error?: string }> {
    const webhook = await this.webhookRepository.findOne({
      where: { id },
    });

    if (!webhook) {
      throw new NotFoundException(`Webhook with ID ${id} not found`);
    }

    const testPayload = {
      event: 'test.event',
      timestamp: new Date(),
      data: {
        message: 'This is a test webhook event',
      },
    };

    return this.triggerWebhook(webhook, 'test.event' as WebhookEvent, testPayload);
  }

  private async triggerWebhook(
    webhook: Webhook,
    event: WebhookEvent | string,
    payload: Record<string, any>,
  ): Promise<{ success: boolean; statusCode?: number; error?: string }> {
    const body = JSON.stringify({
      event,
      timestamp: new Date(),
      data: payload,
    });

    const signature = this.generateSignature(body, webhook.secret || '');

    try {
      // In real implementation, use actual HTTP client (axios, fetch, etc.)
      // const response = await axios.post(webhook.url, JSON.parse(body), {
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'X-Webhook-Signature': signature,
      //   },
      //   timeout: 10000,
      // });

      console.log(`Triggering webhook: ${webhook.url}, Event: ${event}`);

      webhook.lastTriggeredAt = new Date();
      webhook.failureCount = 0;
      await this.webhookRepository.save(webhook);

      return { success: true, statusCode: 200 };
    } catch (error) {
      webhook.failureCount++;

      if (webhook.failureCount >= 5) {
        webhook.active = false;
      }

      await this.webhookRepository.save(webhook);

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private generateSignature(body: string, secret: string): string {
    return crypto
      .createHmac('sha256', secret)
      .update(body)
      .digest('hex');
  }

  private generateSecret(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return url.startsWith('https://') || url.startsWith('http://');
    } catch {
      return false;
    }
  }

  async notifyProjectStatusChange(
    projectId: string,
    oldStatus: string,
    newStatus: string,
    organizationId: string,
  ): Promise<void> {
    const eventMap: Record<string, WebhookEvent> = {
      submitted: WebhookEvent.PROJECT_SUBMITTED,
      validated: WebhookEvent.PROJECT_VALIDATED,
      registered: WebhookEvent.PROJECT_REGISTERED,
    };

    const event = eventMap[newStatus];
    if (event) {
      await this.dispatchWebhook(organizationId, event, {
        projectId,
        oldStatus,
        newStatus,
        timestamp: new Date(),
      });
    }
  }

  async notifyHCUStatusChange(
    hcuId: string,
    serialNumber: string,
    oldStatus: string,
    newStatus: string,
    organizationId: string,
  ): Promise<void> {
    const eventMap: Record<string, WebhookEvent> = {
      issued: WebhookEvent.HCU_ISSUED,
      transferred: WebhookEvent.HCU_TRANSFERRED,
      retired: WebhookEvent.HCU_RETIRED,
    };

    const event = eventMap[newStatus];
    if (event) {
      await this.dispatchWebhook(organizationId, event, {
        hcuId,
        serialNumber,
        oldStatus,
        newStatus,
        timestamp: new Date(),
      });
    }
  }
}
