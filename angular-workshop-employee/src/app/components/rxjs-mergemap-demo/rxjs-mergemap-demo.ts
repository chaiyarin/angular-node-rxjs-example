import { Component, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Subject,
  from,
  Subscription,
  mergeMap,
  switchMap,
  concatMap,
  exhaustMap,
  toArray,
  tap,
  finalize,
} from 'rxjs';
import { RxjsDemoService, Post, LogEntry } from '../../services/rxjs-demo';

type OperatorType = 'mergeMap' | 'switchMap' | 'concatMap';

@Component({
  selector: 'app-rxjs-mergemap-demo',
  imports: [CommonModule],
  templateUrl: './rxjs-mergemap-demo.html',
  styleUrl: './rxjs-mergemap-demo.css',
})
export class RxjsMergemapDemo implements OnDestroy {
  private demoService = inject(RxjsDemoService);
  private subscription?: Subscription;

  posts: Post[] = [];
  logs: LogEntry[] = [];
  loading = false;
  startTime = 0;
  totalTime = 0;
  activeOperator: OperatorType | null = null;
  activeRequests = 0;

  // For the rapid-click demo (switchMap vs mergeMap)
  private searchTrigger$ = new Subject<number>();
  rapidClickLogs: LogEntry[] = [];
  rapidClickPosts: Post[] = [];
  rapidClickLoading = false;
  rapidClickSubscription?: Subscription;
  rapidClickOperator: OperatorType | null = null;

  // For the exhaustMap demo (submit order)
  private submitTrigger$ = new Subject<void>();
  exhaustMapLogs: LogEntry[] = [];
  exhaustMapOrders: { orderId: number; status: string }[] = [];
  exhaustMapLoading = false;
  exhaustMapSubscription?: Subscription;
  exhaustMapOperator: 'exhaustMap' | 'mergeMap' | null = null;
  exhaustMapStartTime = 0;
  submitClickCount = 0;

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.rapidClickSubscription?.unsubscribe();
    this.exhaustMapSubscription?.unsubscribe();
    this.searchTrigger$.complete();
    this.submitTrigger$.complete();
  }

  // ============================================================
  // SCENARIO 1: Load all users' posts (mergeMap vs concatMap)
  // Demonstrates: parallel vs sequential inner subscriptions
  // ============================================================
  loadAllUserPosts(operator: OperatorType): void {
    this.subscription?.unsubscribe();
    this.posts = [];
    this.logs = [];
    this.loading = true;
    this.activeOperator = operator;
    this.activeRequests = 0;
    this.startTime = Date.now();
    this.totalTime = 0;

    this.addLog('🚀 Fetching list of users...', 'info');

    this.subscription = this.demoService
      .getUsers()
      .pipe(
        tap((users) =>
          this.addLog(`✅ Got ${users.length} users. Now fetching each user's posts...`, 'info')
        ),
        // Flatten array of users into individual emissions
        switchMap((users) => from(users)),
        // THIS IS THE KEY PART - compare operators:
        (source) => {
          switch (operator) {
            case 'mergeMap':
              // mergeMap: subscribes to ALL inner observables concurrently
              return source.pipe(
                mergeMap((user) => {
                  this.activeRequests++;
                  this.addLog(`📡 [mergeMap] Request STARTED for ${user.name} (id=${user.id})`, 'start');
                  return this.demoService.getPostsByUserId(user.id).pipe(
                    tap(() => {
                      this.activeRequests--;
                      this.addLog(`📦 [mergeMap] Response RECEIVED for ${user.name}`, 'complete');
                    })
                  );
                })
              );
            case 'concatMap':
              // concatMap: waits for each inner observable to complete before subscribing to the next
              return source.pipe(
                concatMap((user) => {
                  this.activeRequests = 1;
                  this.addLog(`📡 [concatMap] Request STARTED for ${user.name} (id=${user.id}) — waiting for completion before next`, 'start');
                  return this.demoService.getPostsByUserId(user.id).pipe(
                    tap(() => {
                      this.activeRequests = 0;
                      this.addLog(`📦 [concatMap] Response RECEIVED for ${user.name}`, 'complete');
                    })
                  );
                })
              );
            case 'switchMap':
              // switchMap: cancels previous inner observable when new one arrives
              return source.pipe(
                switchMap((user) => {
                  this.activeRequests = 1;
                  this.addLog(`📡 [switchMap] Request STARTED for ${user.name} (id=${user.id}) — previous cancelled!`, 'start');
                  return this.demoService.getPostsByUserId(user.id).pipe(
                    tap(() => {
                      this.activeRequests = 0;
                      this.addLog(`📦 [switchMap] Response RECEIVED for ${user.name}`, 'complete');
                    })
                  );
                })
              );
          }
        },
        finalize(() => {
          this.loading = false;
          this.totalTime = Date.now() - this.startTime;
          this.addLog(`🏁 DONE! Total time: ${this.totalTime}ms`, 'info');
        })
      )
      .subscribe({
        next: (posts) => {
          this.posts.push(...posts);
        },
        error: (err) => this.addLog(`❌ Error: ${err.message}`, 'info'),
      });
  }

  // ============================================================
  // SCENARIO 2: Rapid click demo (mergeMap vs switchMap)
  // Demonstrates: mergeMap keeps all, switchMap cancels previous
  // ============================================================
  setupRapidClickDemo(operator: OperatorType): void {
    this.rapidClickSubscription?.unsubscribe();
    this.rapidClickLogs = [];
    this.rapidClickPosts = [];
    this.rapidClickLoading = false;
    this.rapidClickOperator = operator;

    const addRapidLog = (message: string, type: LogEntry['type']) => {
      this.rapidClickLogs.push({
        time: Date.now() - (this.startTime || Date.now()),
        message,
        type,
      });
    };

    const pipe$ =
      operator === 'mergeMap'
        ? this.searchTrigger$.pipe(
            mergeMap((userId) => {
              addRapidLog(`📡 [mergeMap] Fetching posts for User ${userId} — runs in parallel`, 'start');
              return this.demoService.getPostsByUserId(userId).pipe(
                tap(() => addRapidLog(`📦 [mergeMap] Got posts for User ${userId}`, 'complete'))
              );
            })
          )
        : this.searchTrigger$.pipe(
            switchMap((userId) => {
              addRapidLog(`📡 [switchMap] Fetching posts for User ${userId} — previous request CANCELLED`, 'start');
              return this.demoService.getPostsByUserId(userId).pipe(
                tap(() => addRapidLog(`📦 [switchMap] Got posts for User ${userId}`, 'complete'))
              );
            })
          );

    this.rapidClickSubscription = pipe$.subscribe({
      next: (posts) => {
        this.rapidClickPosts = posts; // switchMap replaces, mergeMap accumulates
        if (operator === 'mergeMap') {
          this.rapidClickPosts = [...this.rapidClickPosts];
        }
      },
    });
  }

  simulateRapidClicks(): void {
    this.rapidClickLogs = [];
    this.rapidClickPosts = [];
    this.startTime = Date.now();

    // Simulate user clicking rapidly: User 1, then 2, then 3, then 4
    [1, 2, 3, 4].forEach((userId, i) => {
      setTimeout(() => {
        this.rapidClickLogs.push({
          time: Date.now() - this.startTime,
          message: `🖱️ User clicked: "Show posts for User ${userId}"`,
          type: 'info',
        });
        this.searchTrigger$.next(userId);
      }, i * 300); // 300ms between each click
    });
  }

  private addLog(message: string, type: LogEntry['type']): void {
    this.logs.push({
      time: Date.now() - this.startTime,
      message,
      type,
    });
  }

  clearAll(): void {
    this.subscription?.unsubscribe();
    this.posts = [];
    this.logs = [];
    this.loading = false;
    this.totalTime = 0;
    this.activeOperator = null;
    this.activeRequests = 0;
  }

  // ============================================================
  // SCENARIO 3: exhaustMap — Submit Order (prevent duplicate submit)
  // Demonstrates: exhaustMap ignores new emissions while inner is active
  // Compare with mergeMap which processes ALL clicks
  // ============================================================
  setupExhaustMapDemo(operator: 'exhaustMap' | 'mergeMap'): void {
    this.exhaustMapSubscription?.unsubscribe();
    this.exhaustMapLogs = [];
    this.exhaustMapOrders = [];
    this.exhaustMapLoading = false;
    this.exhaustMapOperator = operator;
    this.exhaustMapStartTime = Date.now();
    this.submitClickCount = 0;
    this.demoService.resetOrderCounter();

    const addExhaustLog = (message: string, type: LogEntry['type']) => {
      this.exhaustMapLogs.push({
        time: Date.now() - this.exhaustMapStartTime,
        message,
        type,
      });
    };

    const pipe$ =
      operator === 'exhaustMap'
        ? this.submitTrigger$.pipe(
            exhaustMap(() => {
              this.exhaustMapLoading = true;
              addExhaustLog('📡 [exhaustMap] Order request ACCEPTED — processing (2s)...', 'start');
              return this.demoService.submitOrder().pipe(
                tap((order) => {
                  this.exhaustMapLoading = false;
                  addExhaustLog(`✅ [exhaustMap] Order #${order.orderId} CONFIRMED!`, 'complete');
                })
              );
            })
          )
        : this.submitTrigger$.pipe(
            mergeMap(() => {
              this.exhaustMapLoading = true;
              addExhaustLog('📡 [mergeMap] Order request ACCEPTED — processing (2s)...', 'start');
              return this.demoService.submitOrder().pipe(
                tap((order) => {
                  addExhaustLog(`✅ [mergeMap] Order #${order.orderId} CONFIRMED!`, 'complete');
                })
              );
            })
          );

    this.exhaustMapSubscription = pipe$.subscribe({
      next: (order) => {
        this.exhaustMapOrders.push(order);
      },
    });
  }

  onSubmitClick(): void {
    this.submitClickCount++;
    const addExhaustLog = (message: string, type: LogEntry['type']) => {
      this.exhaustMapLogs.push({
        time: Date.now() - this.exhaustMapStartTime,
        message,
        type,
      });
    };
    addExhaustLog(`🖱️ Click #${this.submitClickCount}: User pressed "Submit Order"`, 'info');
    this.submitTrigger$.next();
  }

  simulateSpamClicks(): void {
    // Simulate 5 rapid clicks, 400ms apart
    for (let i = 0; i < 5; i++) {
      setTimeout(() => this.onSubmitClick(), i * 400);
    }
  }
}
