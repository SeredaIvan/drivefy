import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, any> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        // Log for debugging (will be visible in backend console)
        // console.log('[Interceptor] Raw data:', data);

        if (data === null || data === undefined) {
          return { data: null };
        }

        // If it's a paginated response (has items OR data as array, AND total)
        const isPaginated = typeof data === 'object' && 
          (Array.isArray(data.items) || Array.isArray(data.data)) && 
          'total' in data;

        if (isPaginated) {
          const items = data.items || data.data;
          const { items: _i, data: _d, ...rest } = data;
          return {
            items,
            ...rest,
          };
        }

        // If it's an array, turn it into a standardized collection
        if (Array.isArray(data)) {
          return { items: data, total: data.length };
        }
        
        // If it's already wrapped in data: { ... } (single object)
        if (typeof data === 'object' && 'data' in data && Object.keys(data).length === 1) {
          return data;
        }

        // Otherwise wrap single object in data
        return { data };
      }),
    );
  }
}
