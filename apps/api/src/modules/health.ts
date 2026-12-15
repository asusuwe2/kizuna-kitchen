import { Controller, Get, Header } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  @Header('Cache-Control', 'no-store')
  check() {
    return {
      status: 'ok',
      service: 'kizuna-api',
      version: '1.0.0',
      integrations: {
        supabase: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
        resend: Boolean(process.env.RESEND_API_KEY),
        midtrans: Boolean(process.env.MIDTRANS_SERVER_KEY),
        googleOidc: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
      },
      timestamp: new Date().toISOString()
    };
  }
}
