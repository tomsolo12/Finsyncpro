import { Request, Response } from "express";
import { createBankingService } from "../integrations/banking-services";

// Webhook handler for real-time financial data processing
export class FinancialWebhookHandler {
  
  // Stripe webhook handler for payment events
  async handleStripeWebhook(req: Request, res: Response) {
    try {
      const sig = req.headers['stripe-signature'] as string;
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
      
      if (!webhookSecret || webhookSecret.includes("YOUR_")) {
        return res.status(400).json({ 
          error: "Stripe webhook secret not configured" 
        });
      }

      const event = req.body;
      
      switch (event.type) {
        case 'payment_intent.succeeded':
          await this.processPaymentSuccess(event.data.object);
          break;
        case 'payment_intent.payment_failed':
          await this.processPaymentFailure(event.data.object);
          break;
        case 'charge.dispute.created':
          await this.processDispute(event.data.object);
          break;
        default:
          console.log(`Unhandled Stripe event type: ${event.type}`);
      }

      res.json({ received: true });
    } catch (error) {
      console.error('Stripe webhook error:', error);
      res.status(400).json({ error: 'Webhook processing failed' });
    }
  }

  // Plaid webhook handler for banking events
  async handlePlaidWebhook(req: Request, res: Response) {
    try {
      const { webhook_type, webhook_code, item_id, error } = req.body;
      
      switch (webhook_type) {
        case 'TRANSACTIONS':
          if (webhook_code === 'SYNC_UPDATES_AVAILABLE') {
            await this.syncPlaidTransactions(item_id);
          }
          break;
        case 'ITEM':
          if (webhook_code === 'ERROR') {
            await this.handlePlaidError(item_id, error);
          }
          break;
        case 'AUTH':
          if (webhook_code === 'AUTOMATICALLY_VERIFIED') {
            await this.processAccountVerification(item_id);
          }
          break;
        default:
          console.log(`Unhandled Plaid webhook type: ${webhook_type}`);
      }

      res.json({ acknowledged: true });
    } catch (error) {
      console.error('Plaid webhook error:', error);
      res.status(400).json({ error: 'Webhook processing failed' });
    }
  }

  // Process successful payment from Stripe
  private async processPaymentSuccess(paymentIntent: any) {
    const transaction = {
      id: paymentIntent.id,
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency,
      description: paymentIntent.description || 'Payment received',
      status: 'completed',
      type: 'credit',
      source: 'stripe',
      timestamp: new Date(paymentIntent.created * 1000).toISOString(),
      metadata: paymentIntent.metadata
    };

    await this.storeTransaction(transaction);
    await this.triggerAutomatedWorkflows(transaction);
  }

  // Process failed payment from Stripe
  private async processPaymentFailure(paymentIntent: any) {
    const transaction = {
      id: paymentIntent.id,
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency,
      description: 'Payment failed',
      status: 'failed',
      type: 'credit',
      source: 'stripe',
      timestamp: new Date(paymentIntent.created * 1000).toISOString(),
      failureReason: paymentIntent.last_payment_error?.message
    };

    await this.storeTransaction(transaction);
    await this.triggerFailureWorkflows(transaction);
  }

  // Sync transactions from Plaid
  private async syncPlaidTransactions(itemId: string) {
    try {
      const plaidService = createBankingService('plaid');
      console.log(`Syncing Plaid transactions for item: ${itemId}`);
    } catch (error) {
      console.error('Failed to sync Plaid transactions:', error);
    }
  }

  // Handle Plaid errors
  private async handlePlaidError(itemId: string, error: any) {
    console.error(`Plaid error for item ${itemId}:`, error);
  }

  // Store transaction in database
  private async storeTransaction(transaction: any) {
    console.log('Storing transaction:', transaction.id);
  }

  // Trigger automated workflows based on transaction
  private async triggerAutomatedWorkflows(transaction: any) {
    console.log('Triggering workflows for transaction:', transaction.id);
  }

  // Trigger failure handling workflows
  private async triggerFailureWorkflows(transaction: any) {
    console.log('Triggering failure workflows for transaction:', transaction.id);
  }

  // Process account verification
  private async processAccountVerification(itemId: string) {
    console.log(`Account verified for item: ${itemId}`);
  }
}

export const financialWebhookHandler = new FinancialWebhookHandler();