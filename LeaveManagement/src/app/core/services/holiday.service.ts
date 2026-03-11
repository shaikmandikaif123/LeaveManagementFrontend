import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Holiday } from '../models/holiday.model';
import { LoggerService } from './logger.service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HolidayService {
  private apiUrl = `${environment.apiUrl}/holidays`;
  private holidaysSubject = new BehaviorSubject<Holiday[]>([]);
  public holidays$ = this.holidaysSubject.asObservable();

  constructor(
    private http: HttpClient,
    private logger: LoggerService
  ) {
    this.logger.info('HolidayService initialized');
    this.loadHolidays();
  }

  loadHolidays(): void {
    this.getHolidays().subscribe({
      next: (holidays) => this.holidaysSubject.next(holidays),
      error: (error) => this.logger.error(`Failed to load holidays: ${error.message}`)
    });
  }

  getHolidays(): Observable<Holiday[]> {
    this.logger.info('Fetching holidays');
    return this.http.get<Holiday[]>(this.apiUrl).pipe(
      tap(holidays => {
        this.logger.info(`Fetched ${holidays.length} holidays`);
        this.holidaysSubject.next(holidays);
      }),
      catchError(error => {
        this.logger.error(`Failed to fetch holidays: ${error.message}`);
        return throwError(() => new Error('Failed to fetch holidays'));
      })
    );
  }

  getHolidaysByYear(year: number): Observable<Holiday[]> {
    this.logger.info(`Fetching holidays for year: ${year}`);
    return this.http.get<Holiday[]>(`${this.apiUrl}?year=${year}`).pipe(
      catchError(error => {
        this.logger.error(`Failed to fetch holidays: ${error.message}`);
        return throwError(() => new Error('Failed to fetch holidays'));
      })
    );
  }

  getHolidaysByMonth(month: number, year: number): Observable<Holiday[]> {
    this.logger.info(`Fetching holidays for month: ${month}, year: ${year}`);
    return this.http.get<Holiday[]>(`${this.apiUrl}?month=${month}&year=${year}`).pipe(
      catchError(error => {
        this.logger.error(`Failed to fetch holidays: ${error.message}`);
        return throwError(() => new Error('Failed to fetch holidays'));
      })
    );
  }

  isHoliday(date: Date): boolean {
    const holidays = this.holidaysSubject.value;
    return holidays.some(h => {
      const holidayDate = new Date(h.date);
      return (
        holidayDate.getDate() === date.getDate() &&
        holidayDate.getMonth() === date.getMonth() &&
        holidayDate.getFullYear() === date.getFullYear()
      );
    });
  }

  isWeekend(date: Date): boolean {
    const dayOfWeek = date.getDay();
    return dayOfWeek === 0 || dayOfWeek === 6;
  }
}
