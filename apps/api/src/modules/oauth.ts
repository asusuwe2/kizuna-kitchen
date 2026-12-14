import {
  Body,
  Controller,
  Get,
  HttpException,
  Injectable,
  Module,
  Post,
  Query,
  Req,
  Res,
  ServiceUnavailableException
} from '@nestjs/common';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { randomBytes } from 'node:crypto';
import { AuthModule, AuthService } from './auth';
import { CustomerAuthModule, CustomerAuthService } from './customer-auth';
import { requestCookie, setAuthCookies, type CookieRequest, type CookieResponse } from '../common/cookies';


interface OAuthRequest extends CookieRequest {
  query?: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown>;
}

interface RedirectResponse extends CookieResponse {
  redirect: (url: string) => void;
}

const STATE_COOKIE = 'kk_oauth';
const STATE_TTL_MS = 10 * 60_000;
const LOCALES = ['id', 'en', 'ja'];

function webOrigin() {
  return (process.env.WEB_ORIGIN ?? 'http://127.0.0.1:3000').split(',')[0]!.trim();
}

function apiOrigin() {
  return (process.env.API_PUBLIC_URL ?? `http://127.0.0.1:${process.env.API_PORT ?? 4000}`).replace(/\/$/, '');
}

function cookieOptions() {
  const sameSite =
    process.env.COOKIE_SAMESITE === 'none' ? 'none' : 'lax';
  return {
    httpOnly: true,
    secure: sameSite === 'none' || process.env.NODE_ENV === 'production',
    sameSite,
    path: '/v1/auth/oauth',
    maxAge: STATE_TTL_MS
  } as const;
}

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

interface GooglePayload {
  email?: string;
  email_verified?: boolean;
  name?: string;
  given_name?: string;
}

@Injectable()
export class OAuthService {
  constructor(
    private readonly auth: AuthService,
    private readonly customers: CustomerAuthService
  ) {}

  private config() {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      throw new ServiceUnavailableException('Login Google belum dikonfigurasi (GOOGLE_CLIENT_ID/SECRET).');
    }
    return {
      provider: 'google' as const,
      clientId,
      clientSecret,
      redirectUri: `${apiOrigin()}/v1/auth/oauth/google/callback`,
      authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: 'https://oauth2.googleapis.com/token',
      jwks: createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs')),
      issuer: ['https://accounts.google.com', 'accounts.google.com']
    };
  }

  start(localeInput: string | undefined, res: CookieResponse) {
    const config = this.config();
    const locale = LOCALES.includes(localeInput ?? '') ? localeInput! : 'id';
    const state = randomBytes(24).toString('hex');

    res.cookie(STATE_COOKIE, `${config.provider}:${locale}:${state}`, cookieOptions());

    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      response_type: 'code',
      state,
      scope: 'openid email profile',
      prompt: 'select_account',
      access_type: 'online'
    });

    return { url: `${config.authorizeUrl}?${params.toString()}`, provider: config.provider };
  }

  private async exchange(config: ReturnType<OAuthService['config']>, code: string) {
    const payload = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: config.clientId,
      redirect_uri: config.redirectUri
    });

    payload.set('client_secret', config.clientSecret);

    const response = await fetch(config.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: payload
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error(`[kizuna:oauth:${config.provider}]`, response.status, detail.slice(0, 500));
      throw new HttpException('Provider menolak pertukaran kode OAuth.', 502);
    }

    const tokens = (await response.json()) as { id_token?: string };
    if (!tokens.id_token) throw new HttpException('Provider tidak mengembalikan id_token.', 502);

    const verified = await jwtVerify(tokens.id_token, config.jwks, {
      issuer: config.issuer,
      audience: config.clientId
    });
    return verified.payload as GooglePayload & { email?: string };
  }

  async callback(
    req: OAuthRequest,
    res: RedirectResponse,
    input: { code?: string; state?: string }
  ) {
    const config = this.config();
    const locale = this.localeFromCookie(req) ?? 'id';

    const fail = (reason: string) => {
      res.clearCookie(STATE_COOKIE, cookieOptions());
      res.redirect(`${webOrigin()}/${locale}/login?oauth=error&reason=${encodeURIComponent(reason)}`);
    };

    const cookie = requestCookie(req, STATE_COOKIE);
    const [cookieProvider, cookieLocale, cookieState] = (cookie ?? '').split(':');
    if (!cookie || cookieProvider !== config.provider || !cookieState) return fail('state_missing');
    if (!LOCALES.includes(cookieLocale ?? '')) return fail('state_invalid');
    if (!input.state || input.state !== cookieState) return fail('state_mismatch');
    if (!input.code) return fail('code_missing');

    try {
      const profile = await this.exchange(config, input.code);
      const email = profile.email?.toLowerCase();
      if (!email) return fail('email_missing');

      const { id } = await this.customers.findOrCreateOAuthAccount(
        email,
        profile.name || profile.given_name || email.split('@')[0] || 'Kizuna Guest'
      );

      const tokens = this.auth.issueCustomerSession(id);
      setAuthCookies(res, tokens);
      res.clearCookie(STATE_COOKIE, cookieOptions());
      res.redirect(`${webOrigin()}/${cookieLocale}/account?oauth=ok`);
    } catch (error) {
      console.error('[kizuna:oauth]', error);
      return fail('exchange_failed');
    }
  }

  /** Locale is read from the signed state cookie before it is consumed. */
  private localeFromCookie(req: OAuthRequest) {
    const cookie = requestCookie(req, STATE_COOKIE);
    const [cookieProvider, locale] = (cookie ?? '').split(':');
    return cookieProvider === 'google' && LOCALES.includes(locale ?? '') ? locale : undefined;
  }
}

@Controller('auth/oauth')
export class OAuthController {
  constructor(private readonly oauth: OAuthService) {}

  /** Drives which social buttons the web renders; never exposes secrets. */
  @Get('providers')
  providers() {
    return {
      google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
    };
  }

  @Get('google')
  start(
    @Query('locale') locale: string | undefined,
    @Res({ passthrough: true }) res: CookieResponse
  ) {
    return this.oauth.start(locale, res);
  }

  @Get('google/callback')
  async callbackGet(
    @Req() req: OAuthRequest,
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Res() res: RedirectResponse
  ) {
    await this.oauth.callback(req, res, { code: single(code), state: single(state) });
  }

  @Post('google/callback')
  async callbackPost(
    @Req() req: OAuthRequest,
    @Body() body: Record<string, unknown>,
    @Res() res: RedirectResponse
  ) {
    await this.oauth.callback(req, res, {
      code: typeof body.code === 'string' ? body.code : undefined,
      state: typeof body.state === 'string' ? body.state : undefined
    });
  }
}

@Module({
  imports: [AuthModule, CustomerAuthModule],
  controllers: [OAuthController],
  providers: [OAuthService]
})
export class OAuthModule {}
