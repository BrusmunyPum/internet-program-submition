# Week 6: Explain it

## 1. `DELETE /events/2` returns 204 and then 404 — is `DELETE` still idempotent?

Yes, `DELETE` is still idempotent. An operation is idempotent when sending the same request once or multiple times leaves the **server state** in the same final condition: after event `2` is deleted on the first call, repeating `DELETE /events/2` keeps event `2` absent without deleting any other resource. Idempotency applies to the resulting state on the server rather than requiring every repeated call to return the exact same HTTP status code (204 on the first deletion, 404 once the resource is already gone).

## 2. Which program blocks cross-origin responses without CORS, and why can `curl` read them?

The **web browser** running the Vue app on port 5173 blocks frontend JavaScript from reading the response when CORS headers (configured via `app.enableCors` in `src/setup.ts`) are missing. Because `http://localhost:5173` and `http://localhost:3000` use different ports, the browser enforces the Same-Origin Policy and hides the response unless `Access-Control-Allow-Origin` allows `http://localhost:5173`. `curl` is a command-line HTTP client rather than a browser, so it does not enforce CORS and can read the server's response directly.

## 3. Who creates `EventsService`, when, and how many are created?

NestJS's dependency injection (DI) container creates `EventsService` automatically because the class is decorated with `@Injectable()` and listed in `EventsModule`'s `providers` array. It is instantiated once during application startup when NestJS initializes its modules (`NestFactory.create(AppModule)` in `src/main.ts`, or `app.init()` in tests). Because NestJS providers default to singleton scope, only **one** shared `EventsService` instance is created and injected into both `EventsController` and `BookingsService`, so both operate on the same in-memory `events` list.

## 4. Which line refuses `"booked": 50`, and what happens without it?

Line 9 of `src/setup.ts`, `forbidNonWhitelisted: true` inside `new ValidationPipe(...)`, refuses the request with HTTP 400 (`property booked should not exist`) because `booked` is not defined on `CreateEventDto`. Without `forbidNonWhitelisted: true` (while `whitelist: true` stays on), `ValidationPipe` silently strips `booked` from the DTO, so `POST /events` returns `201` with `booked: 0` instead of rejecting the extra field. If `whitelist: true` were also removed, `booked: 50` would reach the service—and while `EventsService.create` overwrites it with `booked: 0`, `EventsService.update` (`PATCH /events/:id`) uses `Object.assign(event, updates)` and would let clients overwrite `booked`.

## 5. Why is "not enough seats" in `BookingsService` instead of the controller or Vue form?

Checking seat availability only in the Vue form is unsafe because browser validation can be bypassed easily with `curl`, REST Client, or modified requests, so the server must enforce capacity limits authoritatively. Placing the rule in `BookingsService` instead of `BookingsController` separates HTTP transport details (routes, pipes, status codes) from business logic and state mutations. This keeps the controller thin, ensures consistent enforcement across all callers, and allows `BookingsService` to be unit-tested directly without starting an HTTP server.
