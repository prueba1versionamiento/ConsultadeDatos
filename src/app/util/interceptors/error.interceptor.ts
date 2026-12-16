import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { DtoServicios } from '@cima/libreria/servicios/cima-lib-dto.servicios';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
    constructor(public dtoServicios: DtoServicios) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        return next.handle(request).pipe(
            catchError(err => {
                if (err.status === 401) {
                    // auto logout si el servidor devuelve 401
                    this.dtoServicios.logout(true);
                }

                // Verificamos si la respuesta es un blob
                if (err.error instanceof Blob && err.error.type === 'application/problem+json') {
                    // Si el error es un blob y de tipo 'application/json', intentamos parsearlo
                    return new Observable<HttpEvent<any>>(observer => {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                            try {
                                const errorResponse = JSON.parse(reader.result as string);
                                const error = errorResponse?.message || errorResponse?.detail || err?.statusText;
                                observer.error(new Error(error));
                            } catch (e) {
                                const fallbackError = err?.statusText || 'Unknown Error';
                                observer.error(new Error(fallbackError));
                            }
                        };
                        reader.onerror = () => {
                            observer.error(new Error('Error leyendo la respuesta del servidor'));
                        };
                        // Leemos el blob como texto para poder convertirlo a JSON
                        reader.readAsText(err.error);
                    });
                } else {
                    // Si no es un blob, intentamos manejar el error normalmente
                    try {
                        const errorResponse = JSON.parse(err.error);
                        const error = errorResponse?.message || errorResponse?.detail || err?.statusText;
                        return throwError(() => new Error(error));
                    } catch (e) {
                        const error = err?.error?.message || err?.statusText || 'Unknown Error';
                        return throwError(() => new Error(error));
                    }
                }
            })
        )
    }
}
