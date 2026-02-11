import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  data: T;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    return next.handle().pipe(
      map((data) => {
        // If the data already has a 'data' property (e.g., paginated responses), return as is
        if (data && typeof data === 'object' && 'data' in data) {
          return data;
        }
        // Otherwise, wrap in a data property
        return { data };
      }),
    );
  }
}

