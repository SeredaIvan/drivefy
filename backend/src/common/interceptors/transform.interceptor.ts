import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, any> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        if (data === null || data === undefined) {
          return { data: null };
        }

        // If it's already a standardized paginated response, don't wrap it
        if (
          typeof data === 'object' &&
          data.items &&
          Array.isArray(data.items) &&
          'total' in data
        ) {
          return data;
        }

        // If it's a legacy paginated response (using 'data' for array)
        if (typeof data === 'object' && data.data && Array.isArray(data.data) && 'total' in data) {
          const { data: items, ...rest } = data;
          return {
            items,
            ...rest,
          };
        }

        // If it's an array (non-paginated collection)
        if (Array.isArray(data)) {
          return { items: data, total: data.length };
        }

        // If it's already wrapped in data and nothing else (single object wrapper)
        if (typeof data === 'object' && 'data' in data && Object.keys(data).length === 1) {
          return data;
        }

        // Standard single object wrapper
        return { data };
      }),
    );
  }
}
