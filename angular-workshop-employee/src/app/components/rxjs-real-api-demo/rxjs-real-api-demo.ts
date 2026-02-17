import { Component, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Subject,
  Subscription,
  from,
  mergeMap,
  concatMap,
  switchMap,
  exhaustMap,
  tap,
  finalize,
  take,
} from 'rxjs';
import {
  RxjsRealApiService,
  Post,
  Order,
  LogEntry,
} from '../../services/rxjs-real-api';

type OperatorType = 'mergeMap' | 'concatMap' | 'switchMap' | 'exhaustMap';

@Component({
  selector: 'app-rxjs-real-api-demo',
  imports: [CommonModule],
  templateUrl: './rxjs-real-api-demo.html',
  styleUrl: './rxjs-real-api-demo.css',
})
export class RxjsRealApiDemo implements OnDestroy {
  private api = inject(RxjsRealApiService);

  // ── Scenario 1: Load all users' posts ──────────────────────
  private sub1?: Subscription;
  s1Posts: Post[] = [];
  s1Logs: LogEntry[] = [];
  s1Loading = false;
  s1Start = 0;
  s1Total = 0;
  s1Operator: OperatorType | null = null;
  s1Active = 0;

  // ── Scenario 2: Rapid-click search (switchMap vs mergeMap) ─
  private searchTrigger$ = new Subject<number>();
  private sub2?: Subscription;
  s2Posts: Post[] = [];
  s2Logs: LogEntry[] = [];
  s2Operator: OperatorType | null = null;

  // ── Scenario 3: Submit order (exhaustMap vs mergeMap) ──────
  private submitTrigger$ = new Subject<void>();
  private sub3?: Subscription;
  s3Orders: Order[] = [];
  s3Logs: LogEntry[] = [];
  s3Loading = false;
  s3Operator: OperatorType | null = null;
  s3Start = 0;
  s3Clicks = 0;

  ngOnDestroy(): void {
    this.sub1?.unsubscribe();
    this.sub2?.unsubscribe();
    this.sub3?.unsubscribe();
    this.searchTrigger$.complete();
    this.submitTrigger$.complete();
  }

  // ============================================================
  // SCENARIO 1 — mergeMap / concatMap / switchMap
  // Students: open Chrome DevTools → Network tab to see requests
  // ============================================================
  loadAllUserPosts(operator: OperatorType): void {
    this.sub1?.unsubscribe();
    this.s1Posts = [];
    this.s1Logs = [];
    this.s1Loading = true;
    this.s1Operator = operator;
    this.s1Active = 0;
    this.s1Start = Date.now();
    this.s1Total = 0;

    this.log1('🚀 GET /api/users — fetching user list…', 'info');

    this.sub1 = this.api
      .getUsers()
      .pipe(
        tap((users) =>
          this.log1(`✅ Got ${users.length} users → now fetching each user's posts`, 'info')
        ),
        // flatten array into individual emissions
        switchMap((users) => from(users)),
        // === THIS IS THE KEY OPERATOR ===
        (source) => {
          switch (operator) {
            case 'mergeMap':
              return source.pipe(
                mergeMap((user) => {
                  this.s1Active++;
                  this.log1(`📡 [mergeMap] GET /api/users/${user.id}/posts STARTED — ${user.name}`, 'start');
                  return this.api.getPostsByUserId(user.id).pipe(
                    tap(() => {
                      this.s1Active--;
                      this.log1(`📦 [mergeMap] Response for ${user.name}`, 'complete');
                    })
                  );
                })
              );
            case 'concatMap':
              return source.pipe(
                concatMap((user) => {
                  this.s1Active = 1;
                  this.log1(`📡 [concatMap] GET /api/users/${user.id}/posts STARTED — ${user.name} (waits for previous)`, 'start');
                  return this.api.getPostsByUserId(user.id).pipe(
                    tap(() => {
                      this.s1Active = 0;
                      this.log1(`📦 [concatMap] Response for ${user.name}`, 'complete');
                    })
                  );
                })
              );
            case 'switchMap':
              return source.pipe(
                switchMap((user) => {
                  this.s1Active = 1;
                  this.log1(`📡 [switchMap] GET /api/users/${user.id}/posts STARTED — ${user.name} (previous cancelled!)`, 'start');
                  return this.api.getPostsByUserId(user.id).pipe(
                    tap(() => {
                      this.s1Active = 0;
                      this.log1(`📦 [switchMap] Response for ${user.name}`, 'complete');
                    })
                  );
                })
              );
            default:
              return source.pipe(mergeMap((u) => this.api.getPostsByUserId(u.id)));
          }
        },
        finalize(() => {
          this.s1Loading = false;
          this.s1Total = Date.now() - this.s1Start;
          this.log1(`🏁 DONE — Total: ${this.s1Total}ms — Posts: ${this.s1Posts.length}`, 'info');
        })
      )
      .subscribe({
        next: (posts) => this.s1Posts.push(...posts),
        error: (err) => this.log1(`❌ Error: ${err.message}`, 'info'),
      });
  }

  clearScenario1(): void {
    this.sub1?.unsubscribe();
    this.s1Posts = [];
    this.s1Logs = [];
    this.s1Loading = false;
    this.s1Total = 0;
    this.s1Operator = null;
    this.s1Active = 0;
  }

  // ============================================================
  // SCENARIO 2 — Rapid-click: mergeMap vs switchMap
  // ============================================================
  setupRapidClick(operator: OperatorType): void {
    this.sub2?.unsubscribe();
    this.s2Posts = [];
    this.s2Logs = [];
    this.s2Operator = operator;
    const start = Date.now();

    const pipe$ =
      operator === 'switchMap'
        ? this.searchTrigger$.pipe(
            switchMap((userId) => {
              this.s2Logs.push({ time: Date.now() - start, message: `📡 [switchMap] GET /api/users/${userId}/posts — previous CANCELLED`, type: 'start' });
              return this.api.getPostsByUserId(userId).pipe(
                tap(() => this.s2Logs.push({ time: Date.now() - start, message: `📦 [switchMap] Response for User ${userId}`, type: 'complete' }))
              );
            })
          )
        : this.searchTrigger$.pipe(
            mergeMap((userId) => {
              this.s2Logs.push({ time: Date.now() - start, message: `📡 [mergeMap] GET /api/users/${userId}/posts — runs in parallel`, type: 'start' });
              return this.api.getPostsByUserId(userId).pipe(
                tap(() => this.s2Logs.push({ time: Date.now() - start, message: `📦 [mergeMap] Response for User ${userId}`, type: 'complete' }))
              );
            })
          );

    this.sub2 = pipe$.subscribe({
      next: (posts) => (this.s2Posts = posts),
    });
  }

  simulateRapidClicks(): void {
    this.s2Posts = [];
    this.s2Logs = [];
    const start = Date.now();

    [1, 2, 3, 4].forEach((userId, i) => {
      setTimeout(() => {
        this.s2Logs.push({ time: Date.now() - start, message: `🖱️ Click: "Show posts for User ${userId}"`, type: 'info' });
        this.searchTrigger$.next(userId);
      }, i * 300);
    });
  }

  // ============================================================
  // SCENARIO 3 — exhaustMap vs mergeMap  (submit order)
  // ============================================================
  setupExhaustDemo(operator: 'exhaustMap' | 'mergeMap'): void {
    this.sub3?.unsubscribe();
    this.s3Orders = [];
    this.s3Logs = [];
    this.s3Loading = false;
    this.s3Operator = operator;
    this.s3Start = Date.now();
    this.s3Clicks = 0;

    // reset order counter on backend
    this.api.resetOrderCounter().pipe(take(1)).subscribe();

    const pipe$ =
      operator === 'exhaustMap'
        ? this.submitTrigger$.pipe(
            exhaustMap(() => {
              this.s3Loading = true;
              this.addS3Log('📡 [exhaustMap] POST /api/orders — ACCEPTED (processing 2 s)…', 'start');
              return this.api.submitOrder().pipe(
                tap((o) => {
                  this.s3Loading = false;
                  this.addS3Log(`✅ [exhaustMap] Order #${o.orderId} confirmed`, 'complete');
                })
              );
            })
          )
        : this.submitTrigger$.pipe(
            mergeMap(() => {
              this.s3Loading = true;
              this.addS3Log('📡 [mergeMap] POST /api/orders — ACCEPTED (processing 2 s)…', 'start');
              return this.api.submitOrder().pipe(
                tap((o) => {
                  this.addS3Log(`✅ [mergeMap] Order #${o.orderId} confirmed`, 'complete');
                })
              );
            })
          );

    this.sub3 = pipe$.subscribe({
      next: (order) => this.s3Orders.push(order),
    });
  }

  onSubmitClick(): void {
    this.s3Clicks++;
    this.addS3Log(`🖱️ Click #${this.s3Clicks}: "Submit Order"`, 'info');
    this.submitTrigger$.next();
  }

  simulateSpamClicks(): void {
    for (let i = 0; i < 5; i++) {
      setTimeout(() => this.onSubmitClick(), i * 400);
    }
  }

  // ── helpers ────────────────────────────────────────────────
  private log1(message: string, type: LogEntry['type']): void {
    this.s1Logs.push({ time: Date.now() - this.s1Start, message, type });
  }

  private addS3Log(message: string, type: LogEntry['type']): void {
    this.s3Logs.push({ time: Date.now() - this.s3Start, message, type });
  }
}
